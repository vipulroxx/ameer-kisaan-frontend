import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Tabs, Tab, Grid, Card, CardContent, Chip, Button, Alert, CircularProgress, ToggleButton,
  ToggleButtonGroup, Tooltip,
} from '@mui/material';
import { cropsApi } from '../services/api';
import { useCopy, pick } from '../i18n';
import CropTracker from './CropTracker';
import { GROUPS } from './cropCopy';

const COPY = {
  en: {
    myCrops: 'My crops', guide: 'Crop guide', all: 'All',
    guideIntro: 'Crops suited to Jharkhand, with sowing time, land, seed rate, varieties and the usual growth stages.',
    sowing: 'Sowing', soil: 'Land & soil', seed: 'Seed & spacing', varieties: 'Varieties', stages: 'Growth stages (days after sowing)',
    track: 'Track this crop', photoCheck: 'Photo check available',
    source: 'Timings follow ICAR / Birsa Agricultural University packages of practice for common varieties. Confirm with your KVK.',
  },
  hi: {
    myCrops: 'मेरी फसलें', guide: 'फसल गाइड', all: 'सभी',
    guideIntro: 'झारखंड के लिए उपयुक्त फसलें: बुवाई का समय, ज़मीन, बीज दर, किस्में और बढ़वार के चरण।',
    sowing: 'बुवाई', soil: 'ज़मीन और मिट्टी', seed: 'बीज और दूरी', varieties: 'किस्में', stages: 'बढ़वार के चरण (बुवाई के बाद दिन)',
    track: 'यह फसल दर्ज करें', photoCheck: 'फ़ोटो जाँच उपलब्ध',
    source: 'समय ICAR / बिरसा कृषि विश्वविद्यालय की सामान्य किस्मों की सिफ़ारिशों पर आधारित है। KVK से पुष्टि करें।',
  },
};

const STAGE_COLORS = { germination: '#8bc34a', transplant: '#4caf50', vegetative: '#2e7d32', flowering: '#f9a825', fruiting: '#ef6c00', harvest: '#795548' };

// A horizontal bar showing where each stage falls in the season.
function StageBar({ stages, lang }) {
  const total = stages[stages.length - 1].end;
  return (
    <Box>
      <Box sx={{ position: 'relative', height: 14, bgcolor: 'grey.100', borderRadius: 7, overflow: 'hidden', my: 1 }}>
        {stages.map((s) => (
          <Tooltip key={s.key} title={`${pick(s.name, lang)}: ${s.start}–${s.end}`}>
            <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: `${(s.start / total) * 100}%`, width: `${Math.max(((s.end - s.start) / total) * 100, 2)}%`, bgcolor: STAGE_COLORS[s.kind], opacity: 0.85 }} />
          </Tooltip>
        ))}
      </Box>
      <Box component="ol" sx={{ m: 0, pl: 2.5, '& li': { fontSize: '0.85rem', mb: 0.25 } }}>
        {stages.map((s) => (
          <li key={s.key}>
            <Box component="span" sx={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', bgcolor: STAGE_COLORS[s.kind], mr: 0.75 }} />
            {pick(s.name, lang)} — {s.start}–{s.end}
          </li>
        ))}
      </Box>
    </Box>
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
      <ToggleButtonGroup size="small" exclusive value={season} onChange={(e, v) => v && setSeason(v)} sx={{ mb: 2 }}>
        <ToggleButton value="all">{t('all')}</ToggleButton>
        <ToggleButton value="kharif">{t('kharif')}</ToggleButton>
        <ToggleButton value="rabi">{t('rabi')}</ToggleButton>
      </ToggleButtonGroup>
      {error && <Alert severity="error">{error}</Alert>}
      {!crops.length && !error && <CircularProgress size={24} />}
      <Grid container spacing={2}>
        {shown.map((c) => (
          <Grid item xs={12} md={6} key={c.key}>
            <Card variant="outlined" sx={{ height: '100%', borderRadius: 3, display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{pick(c.name, lang)}</Typography>
                  <Box display="flex" gap={0.5}>
                    <Chip size="small" label={t(c.season)} color={c.season === 'kharif' ? 'success' : 'info'} />
                    <Chip size="small" variant="outlined" label={pick(GROUPS[c.group], lang)} />
                  </Box>
                </Box>
                {[['sowing', c.sowing], ['soil', c.soil], ['seed', c.seed]].map(([k, v]) => (
                  <Typography key={k} variant="body2" sx={{ mt: 1 }}><b>{t(k)}:</b> {pick(v, lang)}</Typography>
                ))}
                <Typography variant="body2" sx={{ mt: 1 }}><b>{t('varieties')}:</b> {c.varieties}</Typography>
                <Typography variant="subtitle2" sx={{ mt: 1.5 }}>{t('stages')}</Typography>
                <StageBar stages={c.stages} lang={lang} />
              </CardContent>
              <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                {c.photoCheck ? <Chip size="small" variant="outlined" color="success" label={t('photoCheck')} /> : <span />}
                <Button variant="contained" size="small" onClick={() => onTrack(c.key)}>{t('track')}</Button>
              </Box>
            </Card>
          </Grid>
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
