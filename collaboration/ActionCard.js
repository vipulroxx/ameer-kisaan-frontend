import React, { useEffect, useState } from 'react';
import { Box, Typography, TextField, MenuItem, Button, Alert, Stack } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { inventoryApi, cropsApi, reportsApi } from '../services/api';
import { useCopy, pick } from '../i18n';

// Kisaan AI can only *suggest* saving something. The farmer checks the filled-in fields here and taps
// Confirm; then the normal API is called, exactly as if the form had been filled by hand.
const COPY = {
  en: {
    title: { add_stock: 'Add to my stock?', start_crop: 'Start tracking this crop?', report_problem: 'Send this problem report?' },
    hint: 'Kisaan AI filled this in. Check it, then confirm. Nothing is saved until you tap Confirm.',
    confirm: 'Confirm', dismiss: 'Not now', saving: 'Saving…', dismissed: 'Not saved.',
    done: { add_stock: 'Added to your stock.', start_crop: 'Crop added to My crops.', report_problem: 'Report sent to the agriculture officer.' },
    open: { add_stock: 'Open My stock', start_crop: 'Open My crops', report_problem: 'Open my reports' },
    f: {
      productName: 'Item', quantity: 'Quantity', unit: 'Unit', price: 'Price per unit (₹)', category: 'Type',
      crop: 'Crop', sownOn: 'Sowing date', areaAcres: 'Area (acres)', severity: 'How serious', description: 'What is happening',
    },
    units: { kg: 'kg', quintal: 'quintal', tonne: 'tonne', litre: 'litre', piece: 'piece', packet: 'packet' },
    cats: { produce: 'Produce', seed: 'Seed', fertiliser: 'Fertiliser', pesticide: 'Pesticide', equipment: 'Equipment', other: 'Other' },
    sev: { low: 'Low', medium: 'Medium', high: 'High', critical: 'Very serious' },
    rcats: { pest: 'Pest', disease: 'Crop disease', weather: 'Weather damage', soil_climate: 'Soil problem', tools: 'Tools & machines', transport: 'Transport & storage', economic: 'Money, loan & price', other: 'Other' },
  },
  hi: {
    title: { add_stock: 'भंडार में जोड़ें?', start_crop: 'यह फसल दर्ज करें?', report_problem: 'यह शिकायत भेजें?' },
    hint: 'किसान AI ने यह भरा है। जाँच लें, फिर पक्का करें। "पक्का करें" दबाने तक कुछ सेव नहीं होगा।',
    confirm: 'पक्का करें', dismiss: 'अभी नहीं', saving: 'सेव हो रहा है…', dismissed: 'सेव नहीं किया।',
    done: { add_stock: 'भंडार में जुड़ गया।', start_crop: 'फसल "मेरी फसलें" में जुड़ गई।', report_problem: 'शिकायत कृषि अधिकारी को भेज दी गई।' },
    open: { add_stock: 'मेरा भंडार खोलें', start_crop: 'मेरी फसलें खोलें', report_problem: 'मेरी शिकायतें खोलें' },
    f: {
      productName: 'सामान', quantity: 'मात्रा', unit: 'इकाई', price: 'प्रति इकाई दाम (₹)', category: 'प्रकार',
      crop: 'फसल', sownOn: 'बुवाई की तारीख', areaAcres: 'रकबा (एकड़)', severity: 'कितना गंभीर', description: 'क्या हो रहा है',
    },
    units: { kg: 'किलो', quintal: 'क्विंटल', tonne: 'टन', litre: 'लीटर', piece: 'नग', packet: 'पैकेट' },
    cats: { produce: 'उपज', seed: 'बीज', fertiliser: 'खाद', pesticide: 'कीटनाशक', equipment: 'उपकरण', other: 'अन्य' },
    sev: { low: 'कम', medium: 'मध्यम', high: 'ज़्यादा', critical: 'बहुत गंभीर' },
    rcats: { pest: 'कीट', disease: 'फसल रोग', weather: 'मौसम से नुकसान', soil_climate: 'मिट्टी की समस्या', tools: 'औज़ार और मशीनें', transport: 'ढुलाई और भंडारण', economic: 'पैसा, कर्ज़ और भाव', other: 'अन्य' },
  },
};

const SCREEN = { add_stock: 'inventory', start_crop: 'crops', report_problem: 'issues' };

async function save(a) {
  if (a.type === 'add_stock') {
    return inventoryApi.create({ productName: a.productName, category: a.category, unit: a.unit,
      variety: a.variety || a.productName, quantity: Number(a.quantity), price: Number(a.price || 0) });
  }
  if (a.type === 'start_crop') return cropsApi.create({ crop: a.crop, sownOn: a.sownOn, areaAcres: Number(a.areaAcres) });
  return reportsApi.create({ crop: a.crop, category: a.category, severity: a.severity, description: a.description });
}

export default function ActionCard({ action, onOpen }) {
  const { t, lang } = useCopy(COPY);
  const [a, setA] = useState(action);
  const [state, setState] = useState('ask'); // ask | saving | done | dismissed
  const [error, setError] = useState('');
  const [crops, setCrops] = useState([]);
  useEffect(() => {
    if (action.type === 'start_crop') cropsApi.calendar().then((c) => setCrops(c.crops)).catch(() => {});
  }, [action.type]);
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value });
  const field = (k, props = {}) => <TextField key={k} label={t(`f.${k}`)} value={a[k] ?? ''} onChange={set(k)} size="small" fullWidth {...props} />;
  const options = (map) => Object.entries(map).map(([k, v]) => <MenuItem key={k} value={k}>{v}</MenuItem>);

  const confirm = async () => {
    setError(''); setState('saving');
    try { await save(a); setState('done'); } catch (e) { setError(e.message); setState('ask'); }
  };

  if (state === 'done') {
    return (
      <Alert icon={<CheckCircleRoundedIcon />} severity="success" sx={{ mt: 1.5 }}
        action={onOpen && <Button color="inherit" size="small" onClick={() => onOpen(SCREEN[a.type])}>{t(`open.${a.type}`)}</Button>}>
        {t(`done.${a.type}`)}
      </Alert>
    );
  }
  if (state === 'dismissed') return <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{t('dismissed')}</Typography>;

  return (
    <Box role="group" aria-label={t(`title.${a.type}`)} sx={{ mt: 1.5, p: 2, borderRadius: 1.5, border: '1px solid', borderColor: 'primary.main', bgcolor: 'tint.main' }}>
      <Typography sx={{ fontWeight: 800 }}>{t(`title.${a.type}`)}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('hint')}</Typography>
      <Stack spacing={1.5}>
        {a.type === 'add_stock' && <>
          {field('productName')}
          <Stack direction="row" spacing={1.5}>
            {field('quantity', { type: 'number', inputProps: { min: 0 } })}
            {field('unit', { select: true, children: options(t('units')) })}
          </Stack>
          <Stack direction="row" spacing={1.5}>
            {field('category', { select: true, children: options(t('cats')) })}
            {field('price', { type: 'number', inputProps: { min: 0 } })}
          </Stack>
        </>}
        {a.type === 'start_crop' && <>
          {field('crop', { select: true, children: crops.length
            ? crops.map((c) => <MenuItem key={c.key} value={c.key}>{pick(c.name, lang)}</MenuItem>)
            : <MenuItem value={a.crop}>{a.crop}</MenuItem> })}
          <Stack direction="row" spacing={1.5}>
            {field('sownOn', { type: 'date', InputLabelProps: { shrink: true } })}
            {field('areaAcres', { type: 'number', inputProps: { min: 0, step: 0.25 } })}
          </Stack>
        </>}
        {a.type === 'report_problem' && <>
          <Stack direction="row" spacing={1.5}>
            {field('crop')}
            {field('severity', { select: true, children: options(t('sev')) })}
          </Stack>
          {field('category', { select: true, children: options(t('rcats')) })}
          {field('description', { multiline: true, minRows: 2 })}
        </>}
      </Stack>
      {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>}
      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
        <Button variant="contained" onClick={confirm} disabled={state === 'saving'}>{state === 'saving' ? t('saving') : t('confirm')}</Button>
        <Button onClick={() => setState('dismissed')} disabled={state === 'saving'}>{t('dismiss')}</Button>
      </Stack>
    </Box>
  );
}
