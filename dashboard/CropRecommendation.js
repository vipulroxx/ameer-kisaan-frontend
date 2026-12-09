import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Button, ButtonBase, Alert, LinearProgress, Stack,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { cropsApi } from '../services/api';
import { useCopy, pick } from '../i18n';
import ScreenHeader from '../ui/ScreenHeader';
import { FieldScene, CropArt } from '../ui/Illustrations';
import { Fact, Level } from '../ui/Visuals';
import ReadAloud from '../ui/ReadAloud';
import { FaCalendarAlt, FaClock } from 'react-icons/fa';
import { SOW_MONTHS, fieldDays } from './cropCopy';
import { panelSx } from '../ui/Layout';

const fitKey = (pct) => (pct >= 70 ? 'good' : pct >= 55 ? 'ok' : 'risky');
const monthName = (m, lang) => new Date(2026, m - 1, 1).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' });

const COPY = {
  en: {
    title: 'Which crop should I grow?', short: 'Tap your answers. The best crops show below.', intro: 'Answer four questions about your field. Crops are ranked for Jharkhand using the state crop calendar; confirm varieties with your KVK.',
    season: 'Season', land: 'Land type', water: 'Water', ph: 'Soil pH (from your Soil Health Card)', goal: 'What matters most?',
    lands: { upland: 'Upland (tanr)', medium: 'Medium land', lowland: 'Low land (don)' },
    waters: { rainfed: 'Rain only', limited: '1–2 irrigations', assured: 'Assured irrigation' },
    phs: { unknown: "Don't know", acidic: 'Acidic (below 5.5)', slight: '5.5–6.5', neutral: '6.5–7.5' },
    goals: { food: 'Food for the family', cash: 'Cash income', soil: 'Improve the soil' },
    results: 'Best matches', none: 'No crop in the calendar fits these conditions well. Try another season or ask your KVK.',
    fit: { good: 'Good fit', ok: 'Possible', risky: 'Risky' }, sowing: 'Sow', duration: '{n} days to harvest', days: '{n} days', toHarvest: 'to harvest', varieties: 'Varieties', track: 'Track this crop',
    phTip: 'Acidic soil: apply lime as per your Soil Health Card before pulses and wheat. Get a free card from the block office or KVK.',
    why: {
      land3: 'Well suited to this land', land1: 'Possible on this land with care', water3: 'Fits your water supply', water1: 'Needs more water than you have — irrigate at critical stages',
      acid: 'Tolerates acidic soil', acidLow: 'Needs lime on acidic soil', goal: 'Matches your goal', pulse: 'A pulse: adds nitrogen to the soil',
      short: 'Short duration — fits before the next crop',
    },
  },
  hi: {
    title: 'कौन सी फसल लगाऊँ?', short: 'जवाब चुनें, सबसे अच्छी फसलें नीचे दिखेंगी।', intro: 'अपने खेत के बारे में चार सवालों के जवाब दें। फसलें झारखंड फसल कैलेंडर के आधार पर क्रम में दिखेंगी; किस्म की पुष्टि KVK से करें।',
    season: 'मौसम', land: 'ज़मीन का प्रकार', water: 'पानी', ph: 'मिट्टी का pH (मृदा स्वास्थ्य कार्ड से)', goal: 'सबसे ज़रूरी क्या है?',
    lands: { upland: 'ऊपरी ज़मीन (टांड़)', medium: 'मध्यम ज़मीन', lowland: 'नीची ज़मीन (दोन)' },
    waters: { rainfed: 'सिर्फ़ बारिश', limited: '1–2 सिंचाई', assured: 'पक्की सिंचाई' },
    phs: { unknown: 'पता नहीं', acidic: 'अम्लीय (5.5 से कम)', slight: '5.5–6.5', neutral: '6.5–7.5' },
    goals: { food: 'परिवार का अनाज', cash: 'नकद आमदनी', soil: 'मिट्टी सुधारना' },
    results: 'सबसे अच्छी फसलें', none: 'इन हालात में कैलेंडर की कोई फसल ठीक नहीं बैठती। दूसरा मौसम चुनें या KVK से पूछें।',
    fit: { good: 'अच्छा विकल्प', ok: 'हो सकती है', risky: 'जोखिम भरा' }, sowing: 'बुवाई', duration: 'कटाई तक {n} दिन', days: '{n} दिन', toHarvest: 'कटाई तक', varieties: 'किस्में', track: 'यह फसल दर्ज करें',
    phTip: 'अम्लीय मिट्टी: दलहन और गेहूँ से पहले मृदा स्वास्थ्य कार्ड के अनुसार चूना डालें। निःशुल्क कार्ड प्रखंड कार्यालय या KVK से बनवाएँ।',
    why: {
      land3: 'इस ज़मीन के लिए बहुत उपयुक्त', land1: 'इस ज़मीन पर ध्यान से हो सकती है', water3: 'आपके पानी के हिसाब से ठीक', water1: 'ज़्यादा पानी चाहिए — ज़रूरी चरणों पर सिंचाई करें',
      acid: 'अम्लीय मिट्टी सह लेती है', acidLow: 'अम्लीय मिट्टी में चूना ज़रूरी', goal: 'आपके लक्ष्य से मेल', pulse: 'दलहन: मिट्टी में नाइट्रोजन बढ़ाती है',
      short: 'कम अवधि — अगली फसल से पहले हो जाती है',
    },
  },
};

// 0 = unsuitable, 1 = possible, 2 = good, 3 = best. Based on Jharkhand land situations
// (tanr / medium / don), water needs and acid tolerance from the crop calendar notes.
export const SUITABILITY = {
  rice: { land: { upland: 1, medium: 3, lowland: 3 }, water: { rainfed: 2, limited: 3, assured: 3 }, acid: 2, goals: { food: 3, cash: 1, soil: 0 } },
  maize: { land: { upland: 3, medium: 2, lowland: 0 }, water: { rainfed: 2, limited: 3, assured: 3 }, acid: 1, goals: { food: 2, cash: 2, soil: 0 } },
  madua: { land: { upland: 3, medium: 1, lowland: 0 }, water: { rainfed: 3, limited: 3, assured: 2 }, acid: 3, goals: { food: 2, cash: 1, soil: 1 } },
  arhar: { land: { upland: 3, medium: 2, lowland: 0 }, water: { rainfed: 3, limited: 3, assured: 2 }, acid: 1, goals: { food: 2, cash: 2, soil: 3 } },
  urad: { land: { upland: 3, medium: 2, lowland: 0 }, water: { rainfed: 3, limited: 3, assured: 2 }, acid: 1, goals: { food: 1, cash: 1, soil: 3 } },
  groundnut: { land: { upland: 3, medium: 1, lowland: 0 }, water: { rainfed: 2, limited: 3, assured: 3 }, acid: 1, goals: { food: 1, cash: 3, soil: 2 } },
  wheat: { land: { upland: 1, medium: 3, lowland: 2 }, water: { rainfed: 0, limited: 1, assured: 3 }, acid: 1, goals: { food: 3, cash: 1, soil: 0 } },
  chana: { land: { upland: 1, medium: 3, lowland: 2 }, water: { rainfed: 2, limited: 3, assured: 2 }, acid: 1, goals: { food: 2, cash: 2, soil: 3 } },
  mustard: { land: { upland: 2, medium: 3, lowland: 2 }, water: { rainfed: 2, limited: 3, assured: 3 }, acid: 2, goals: { food: 1, cash: 2, soil: 0 } },
  potato: { land: { upland: 2, medium: 3, lowland: 1 }, water: { rainfed: 0, limited: 1, assured: 3 }, acid: 3, goals: { food: 2, cash: 3, soil: 0 } },
  tomato: { land: { upland: 2, medium: 3, lowland: 1 }, water: { rainfed: 0, limited: 2, assured: 3 }, acid: 1, goals: { food: 1, cash: 3, soil: 0 } },
};

export function recommend(crops, { season, land, water, ph, goal }) {
  return crops
    .filter((c) => c.season === season && SUITABILITY[c.key])
    .map((c) => {
      const s = SUITABILITY[c.key];
      const l = s.land[land];
      const w = s.water[water];
      if (!l || !w) return null;
      const acid = ph === 'acidic' ? s.acid : ph === 'slight' ? Math.min(3, s.acid + 1) : 2;
      const g = s.goals[goal];
      const score = l * 2 + w * 2 + acid + g * 1.5;
      const why = [];
      why.push({ ok: l >= 2, key: l >= 2 ? 'land3' : 'land1' });
      why.push({ ok: w >= 2, key: w >= 2 ? 'water3' : 'water1' });
      if (ph === 'acidic') why.push({ ok: s.acid >= 2, key: s.acid >= 2 ? 'acid' : 'acidLow' });
      if (g >= 2) why.push({ ok: true, key: 'goal' });
      if (c.group === 'pulse') why.push({ ok: true, key: 'pulse' });
      if (c.stages[c.stages.length - 1].end <= 90) why.push({ ok: true, key: 'short' });
      return { crop: c, score, pct: Math.round((score / 19.5) * 100), why };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

// June-September: Kharif sowing; October-February: Rabi.
const currentSeason = () => ([5, 6, 7, 8].includes(new Date().getMonth()) ? 'kharif' : 'rabi');

const ICONS = {
  season: { kharif: '🌧️', rabi: '❄️' },
  land: { upland: '⛰️', medium: '🌾', lowland: '💧' },
  water: { rainfed: '☁️', limited: '🪣', assured: '🚰' },
  ph: { unknown: '❓', acidic: '🍋', slight: '🟡', neutral: '🟢' },
  goal: { food: '🍚', cash: '💰', soil: '🪱' },
};

// Each answer is a big tile with a picture, so it can be chosen without reading.
function Choice({ name, label, value, onChange, options }) {
  const id = `q-${name}`;
  return (
    <Box>
      <Typography id={id} sx={{ mb: 0.75, fontWeight: 700 }}>{label}</Typography>
      <Box role="radiogroup" aria-labelledby={id} sx={{ display: 'grid', gap: 1, gridTemplateColumns: `repeat(${Math.min(Object.keys(options).length, 4)}, minmax(0, 1fr))` }}>
        {Object.entries(options).map(([k, l]) => {
          const on = value === k;
          return (
            <ButtonBase key={k} role="radio" aria-checked={on} onClick={() => onChange(k)} focusRipple
              sx={{ flexDirection: 'column', gap: 0.25, p: 1, borderRadius: 1.5, minHeight: 76, border: '2px solid',
                borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? 'tint.main' : 'background.paper' }}>
              <Box aria-hidden sx={{ fontSize: 26, lineHeight: 1 }}>{ICONS[name]?.[k]}</Box>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: on ? 800 : 600, lineHeight: 1.2, textAlign: 'center' }}>{l}</Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}

const CropRecommendation = ({ onTrack }) => {
  const { t, lang } = useCopy(COPY);
  const [crops, setCrops] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState({ season: currentSeason(), land: 'upland', water: 'rainfed', ph: 'unknown', goal: 'food' });
  useEffect(() => { cropsApi.calendar().then((c) => setCrops(c.crops)).catch((e) => setError(e.message)); }, []);
  const results = useMemo(() => recommend(crops, q).slice(0, 5), [crops, q]);
  const set = (k) => (v) => setQ({ ...q, [k]: v });

  return (
    <>
    <ScreenHeader title={t('title')} subtitle={t('short')} speak={[t('title'), t('intro')]} art={<FieldScene />} />
    <Box sx={panelSx}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <Stack spacing={2}>
            <Choice name="season" label={t('season')} value={q.season} onChange={set('season')} options={{ kharif: t('kharif'), rabi: t('rabi') }} />
            <Choice name="land" label={t('land')} value={q.land} onChange={set('land')} options={t('lands')} />
            <Choice name="water" label={t('water')} value={q.water} onChange={set('water')} options={t('waters')} />
            <Choice name="ph" label={t('ph')} value={q.ph} onChange={set('ph')} options={t('phs')} />
            <Choice name="goal" label={t('goal')} value={q.goal} onChange={set('goal')} options={t('goals')} />
            {q.ph !== 'neutral' && <Alert severity="info" sx={{ py: 0 }}>{t('phTip')}</Alert>}
          </Stack>
        </Grid>
        <Grid item xs={12} md={7}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{t('results')}</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {!crops.length && !error && <LinearProgress />}
          {crops.length > 0 && !results.length && <Alert severity="warning">{t('none')}</Alert>}
          <Stack spacing={2}>
            {results.map(({ crop, pct, why }, i) => (
              <Card key={crop.key} variant="outlined" sx={{ borderRadius: 2, borderColor: i === 0 ? 'primary.main' : 'divider', borderWidth: i === 0 ? 2 : 1 }}>
                <CardContent sx={{ pb: '12px !important' }}>
                  <Box display="flex" alignItems="center" gap={1.5}>
                    <Box sx={{ width: 56, flexShrink: 0 }} aria-hidden><CropArt group={crop.group} /></Box>
                    <Box flexGrow={1} minWidth={0}>
                      <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>{i + 1}. {pick(crop.name, lang)}</Typography>
                      <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                        <Level n={pct >= 70 ? 3 : pct >= 55 ? 2 : 1} color={pct >= 70 ? 'success.main' : pct >= 55 ? 'warning.main' : 'error.main'} label={t(`fit.${fitKey(pct)}`)} />
                        <Typography variant="body2" sx={{ fontWeight: 700, color: pct >= 70 ? 'success.main' : pct >= 55 ? 'warning.main' : 'error.main' }}>{t(`fit.${fitKey(pct)}`)}</Typography>
                      </Box>
                    </Box>
                    <ReadAloud compact text={[
                      `${pick(crop.name, lang)}: ${t(`fit.${fitKey(pct)}`)}`,
                      `${t('sowing')}: ${(SOW_MONTHS[crop.key] || []).map((m) => monthName(m, lang)).join(', ')}`,
                      t('duration', { n: fieldDays(crop) }),
                      ...why.map((w) => t(`why.${w.key}`)),
                    ]} />
                  </Box>
                  <Box display="flex" gap={2} flexWrap="wrap" mt={1.5}>
                    <Fact icon={<FaCalendarAlt />} value={(SOW_MONTHS[crop.key] || []).map((m) => monthName(m, lang)).join(', ')} label={t('sowing')} />
                    <Fact icon={<FaClock />} tone="#a8760c" value={t('days', { n: fieldDays(crop) })} label={t('toHarvest')} />
                  </Box>
                  <Box display="flex" flexWrap="wrap" gap={0.75} mt={1.5}>
                    {why.map((w) => (
                      <Chip key={w.key} size="small" variant="outlined" color={w.ok ? 'success' : 'warning'}
                        icon={w.ok ? <CheckIcon /> : <WarningAmberIcon />} label={t(`why.${w.key}`)} />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>{t('varieties')}: {crop.varieties}</Typography>
                  {onTrack && <Button size="small" variant={i === 0 ? 'contained' : 'outlined'} sx={{ mt: 1 }} onClick={() => onTrack(crop.key)}>{t('track')}</Button>}
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Grid>
      </Grid>
    </Box>
    </>
  );
};

export default CropRecommendation;
