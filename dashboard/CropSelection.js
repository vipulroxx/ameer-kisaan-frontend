import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Tabs, Tab, Grid, Card, CardContent, Chip, Button, Alert, CircularProgress, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { FaCalendarAlt, FaTint } from 'react-icons/fa';
import { StageArt, CropArt } from '../ui/Illustrations';
import { Fact, FactGrid, MonthStrip, Level } from '../ui/Visuals';
import ReadAloud from '../ui/ReadAloud';
import { SUITABILITY } from './CropRecommendation';
import { cropsApi } from '../services/api';
import { useCopy, pick } from '../i18n';
import CropTracker from './CropTracker';
import { GROUPS, SOW_MONTHS, harvestMonths, fieldDays } from './cropCopy';

const COPY = {
  en: {
    myCrops: 'My crops', guide: 'Crop guide', all: 'All',
    guideIntro: 'Crops suited to Jharkhand, with sowing time, land, seed rate, varieties and the usual growth stages.',
    sowing: 'Sowing', soil: 'Land & soil', seed: 'Seed & spacing', varieties: 'Varieties', stages: 'Growth stages (days after sowing)',
    track: 'Track this crop', photoCheck: 'Photo check available',
    harvestIn: 'Harvest', thisMonth: 'This month', dayCount: '{n} days', inField: 'in the field', dayRange: 'day {a}–{b}',
    water: 'Water', waterLevel: { 1: 'Rain is enough', 2: '1–2 irrigations', 3: 'Needs regular irrigation' },
    bestLand: 'Best land', landShort: { upland: 'Upland', medium: 'Medium', lowland: 'Lowland' },
    lands: { upland: 'Upland (tanr)', medium: 'Medium land', lowland: 'Low land (don)' }, details: 'Full details', season: 'Season',
    daysInField: '{n} days in the field',
    source: 'Timings follow ICAR / Birsa Agricultural University packages of practice for common varieties. Confirm with your KVK.',
  },
  hi: {
    myCrops: 'मेरी फसलें', guide: 'फसल गाइड', all: 'सभी',
    guideIntro: 'झारखंड के लिए उपयुक्त फसलें: बुवाई का समय, ज़मीन, बीज दर, किस्में और बढ़वार के चरण।',
    sowing: 'बुवाई', soil: 'ज़मीन और मिट्टी', seed: 'बीज और दूरी', varieties: 'किस्में', stages: 'बढ़वार के चरण (बुवाई के बाद दिन)',
    track: 'यह फसल दर्ज करें', photoCheck: 'फ़ोटो जाँच उपलब्ध',
    harvestIn: 'कटाई', thisMonth: 'यह महीना', dayCount: '{n} दिन', inField: 'खेत में', dayRange: 'दिन {a}–{b}',
    water: 'पानी', waterLevel: { 1: 'बारिश काफ़ी', 2: '1–2 सिंचाई', 3: 'नियमित सिंचाई ज़रूरी' },
    bestLand: 'सबसे अच्छी ज़मीन', landShort: { upland: 'टांड़', medium: 'मध्यम', lowland: 'दोन' },
    lands: { upland: 'ऊपरी ज़मीन (टांड़)', medium: 'मध्यम ज़मीन', lowland: 'नीची ज़मीन (दोन)' }, details: 'पूरी जानकारी', season: 'मौसम',
    daysInField: 'खेत में {n} दिन',
    source: 'समय ICAR / बिरसा कृषि विश्वविद्यालय की सामान्य किस्मों की सिफ़ारिशों पर आधारित है। KVK से पुष्टि करें।',
  },
};

const LAND_ICON = { upland: '⛰️', medium: '🌾', lowland: '💧' };
const waterNeed = (s) => (!s ? 2 : s.water.rainfed >= 2 ? 1 : s.water.limited >= 2 ? 2 : 3);

// Stage pictures in a row with the usual days under each.
function StageStrip({ stages, lang, t }) {
  return (
    <Box component="ol" aria-label={t('stages')} sx={{ display: 'flex', gap: 0.75, overflowX: 'auto', listStyle: 'none', p: 0, m: 0, pb: 0.5 }}>
      {stages.map((s) => (
        <Box component="li" key={s.key} sx={{ flex: '0 0 74px', textAlign: 'center' }}>
          <Box sx={{ width: 56, mx: 'auto' }} aria-hidden><StageArt kind={s.kind} /></Box>
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, lineHeight: 1.2, mt: 0.25 }}>{pick(s.name, lang)}</Typography>
          <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>{t('dayRange', { a: s.start, b: s.end })}</Typography>
        </Box>
      ))}
    </Box>
  );
}

function GuideCard({ c, onTrack, t, lang }) {
  const [more, setMore] = useState(false);
  const fit = SUITABILITY[c.key];
  const lands = fit ? Object.entries(fit.land).filter(([, v]) => v >= 3).map(([k]) => k) : [];
  const water = waterNeed(fit);
  const sow = SOW_MONTHS[c.key] || [];
  const harvest = harvestMonths(c);
  const monthName = (m) => new Date(2026, m - 1, 1).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' });
  const say = [
    pick(c.name, lang),
    `${t('sowing')}: ${sow.map(monthName).join(', ')}`,
    `${t('harvestIn')}: ${harvest.map(monthName).join(', ')}`,
    t('daysInField', { n: fieldDays(c) }),
    lands.length ? `${t('bestLand')}: ${lands.map((l) => t(`lands.${l}`)).join(', ')}` : '',
    `${t('water')}: ${t(`waterLevel.${water}`)}`,
    pick(c.seed, lang),
  ];
  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 3, display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box sx={{ width: 56, flexShrink: 0 }} aria-hidden><CropArt group={c.group} /></Box>
          <Box flexGrow={1} minWidth={0}>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{pick(c.name, lang)}</Typography>
            <Box display="flex" gap={0.5} mt={0.5}>
              <Chip size="small" label={t(c.season)} color={c.season === 'kharif' ? 'success' : 'info'} />
              <Chip size="small" variant="outlined" label={pick(GROUPS[c.group], lang)} />
            </Box>
          </Box>
          <ReadAloud text={say} compact />
        </Box>

        <Box sx={{ mt: 2 }}>
          <MonthStrip sow={sow} harvest={harvest} lang={lang} labels={{ sow: t('sowing'), harvest: t('harvestIn'), now: t('thisMonth') }} />
        </Box>

        <Box sx={{ mt: 2 }}>
          <FactGrid cols={3}>
            <Fact icon={<FaCalendarAlt />} value={t('dayCount', { n: fieldDays(c) })} label={t('inField')} />
            <Fact icon={<FaTint />} tone="#1e88e5" value={<Level n={water} color="#1e88e5" label={t(`waterLevel.${water}`)} />} label={t(`waterLevel.${water}`)} />
            {lands.length > 0 && (
              <Fact icon={<span aria-hidden>{LAND_ICON[lands[0]]}</span>} tone="#8d6e63"
                value={lands.map((l) => t(`landShort.${l}`)).join(' / ')} label={t('bestLand')} />
            )}
          </FactGrid>
        </Box>

        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 700 }}>{t('stages')}</Typography>
        <StageStrip stages={c.stages} lang={lang} t={t} />

        <Button size="small" onClick={() => setMore(!more)} aria-expanded={more} sx={{ mt: 1, px: 0 }}
          endIcon={<ExpandMoreIcon sx={{ transform: more ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />}>
          {t('details')}
        </Button>
        <Collapse in={more}>
          {[['sowing', c.sowing, '🗓️'], ['soil', c.soil, '🟫'], ['seed', c.seed, '🌱']].map(([k, v, icon]) => (
            <Typography key={k} variant="body2" sx={{ mt: 1 }}><span aria-hidden>{icon} </span><b>{t(k)}:</b> {pick(v, lang)}</Typography>
          ))}
          <Typography variant="body2" sx={{ mt: 1 }}><span aria-hidden>🏷️ </span><b>{t('varieties')}:</b> {c.varieties}</Typography>
        </Collapse>
      </CardContent>
      <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        {c.photoCheck ? <Chip size="small" variant="outlined" color="success" label={t('photoCheck')} /> : <span />}
        <Button variant="contained" onClick={() => onTrack(c.key)}>{t('track')}</Button>
      </Box>
    </Card>
  );
}

function CropGuide({ onTrack, t, lang }) {
  const [crops, setCrops] = useState([]);
  const [season, setSeason] = useState('all');
  const [error, setError] = useState('');
  useEffect(() => { cropsApi.calendar().then((c) => setCrops(c.crops)).catch((e) => setError(e.message)); }, []);
  const shown = crops.filter((c) => season === 'all' || c.season === season);
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('guideIntro')}</Typography>
      <Box role="group" aria-label={t('season')} sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {[['all', t('all'), '🌍'], ['kharif', t('kharif'), '🌧️'], ['rabi', t('rabi'), '❄️']].map(([k, label, icon]) => (
          <Chip key={k} clickable aria-pressed={season === k} onClick={() => setSeason(k)} label={<><span aria-hidden>{icon} </span>{label}</>}
            color={season === k ? 'primary' : 'default'} variant={season === k ? 'filled' : 'outlined'} sx={{ minHeight: 40, fontSize: '0.95rem' }} />
        ))}
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {!crops.length && !error && <CircularProgress size={24} />}
      <Grid container spacing={2}>
        {shown.map((c) => (
          <Grid item xs={12} md={6} key={c.key}><GuideCard c={c} onTrack={onTrack} t={t} lang={lang} /></Grid>
        ))}
      </Grid>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>{t('source')}</Typography>
    </Box>
  );
}

// `trackCrop` (e.g. from Recommendations) opens the "start tracking" form for that crop.
const CropSelection = ({ trackCrop }) => {
  const { t, lang } = useCopy(COPY);
  const [tab, setTab] = useState(0);
  const [startCrop, setStartCrop] = useState(trackCrop || null);
  useEffect(() => { if (trackCrop) { setStartCrop(trackCrop); setTab(0); } }, [trackCrop]);
  return (
    <Box>
      <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="fullWidth" aria-label={t('myCrops')}
        sx={{ mb: 2, p: 0.5, minHeight: 0, borderRadius: 999, bgcolor: 'surface.main', '& .MuiTabs-indicator': { display: 'none' },
          '& .MuiTab-root': { minHeight: 40, borderRadius: 999 },
          '& .MuiTab-root.Mui-selected': { bgcolor: 'background.paper', boxShadow: '0 2px 8px -4px rgba(0,0,0,0.3)' } }}>
        <Tab label={t('myCrops')} />
        <Tab label={t('guide')} />
      </Tabs>
      {tab === 0 && <CropTracker startCrop={startCrop} onStarted={() => setStartCrop(null)} />}
      {tab === 1 && <CropGuide t={t} lang={lang} onTrack={(key) => { setStartCrop(key); setTab(0); }} />}
    </Box>
  );
};

export default CropSelection;
