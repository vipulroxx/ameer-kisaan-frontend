import React, { useEffect, useMemo, useState } from 'react';
import { Autocomplete, Box, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { DISTRICTS, useCopy, districtName } from '../i18n';
import { gpsPlace, searchPlaces } from '../services/places';

const COPY = {
  en: {
    place: 'Place', placeholder: 'Village, city or district', here: 'Use my location', mine: 'My location', home: 'Jharkhand', world: 'Everywhere',
    none: 'No place found. Try a nearby town.', type: 'Type a place name', searching: 'Searching…',
    denied: 'Could not get your location. Allow location for this site, or type a place.',
  },
  hi: {
    place: 'जगह', placeholder: 'गाँव, शहर या ज़िला', here: 'मेरी जगह इस्तेमाल करें', mine: 'मेरी जगह', home: 'झारखंड', world: 'सभी जगहें',
    none: 'जगह नहीं मिली। पास का शहर लिखकर देखें।', type: 'जगह का नाम लिखें', searching: 'खोज रहे हैं…',
    denied: 'आपकी जगह नहीं मिल सकी। इस साइट को लोकेशन की अनुमति दें, या जगह का नाम लिखें।',
  },
};

// Pick a Jharkhand district, any place in the world, or this phone's location.
// onChange gets { district } or { place }, as saved in preferences; `label` names the current one.
export default function PlacePicker({ label, onChange }) {
  const { t, lang } = useCopy(COPY);
  const [text, setText] = useState('');
  const [found, setFound] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const districts = useMemo(() => DISTRICTS.map((d) => ({ key: d.value, name: districtName(d.value, lang), alt: d.value, group: 'home', pick: { district: d.value } })), [lang]);

  // Wait until typing pauses, so one search is one request on the free service.
  useEffect(() => {
    const q = text.trim();
    setFound([]);
    if (q.length < 2) { setBusy(false); return undefined; }
    let live = true;
    setBusy(true);
    const id = setTimeout(() => {
      searchPlaces(q, lang).then((r) => { if (live) setFound(r); }).catch(() => {}).finally(() => { if (live) setBusy(false); });
    }, 400);
    return () => { live = false; clearTimeout(id); };
  }, [text, lang]);

  const q = text.trim().toLowerCase();
  const options = [
    ...districts.filter((d) => !q || d.name.toLowerCase().includes(q) || d.alt.toLowerCase().includes(q)),
    ...found.map((p) => ({ key: `${p.lat},${p.lon}`, name: p.name, sub: p.sub, group: 'world', pick: { place: p } })),
  ];
  const locate = () => {
    setError('');
    gpsPlace().then((p) => onChange({ place: { ...p, name: '' } })).catch(() => setError(t('denied')));
  };

  return (
    <Box sx={{ width: { xs: '100%', sm: 320 } }}>
      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
        <Autocomplete fullWidth size="small" options={options} value={null} inputValue={text} blurOnSelect loading={busy}
          filterOptions={(x) => x} getOptionLabel={(o) => o.name} isOptionEqualToValue={(a, b) => a.key === b.key}
          groupBy={(o) => t(o.group)} loadingText={t('searching')} noOptionsText={q.length < 2 ? t('type') : t('none')}
          onInputChange={(e, v, reason) => setText(reason === 'reset' ? '' : v)}
          onChange={(e, o) => { if (o) { setError(''); onChange(o.pick); } }}
          renderOption={({ key, ...props }, o) => (
            <li key={o.key} {...props}>
              <Box><Typography>{o.name}</Typography>{o.sub && <Typography variant="caption" color="text.secondary">{o.sub}</Typography>}</Box>
            </li>
          )}
          renderInput={(params) => (
            <TextField {...params} label={`${t('place')}: ${label || t('mine')}`} placeholder={t('placeholder')} sx={{ bgcolor: 'background.paper', borderRadius: 1.5 }} />
          )} />
        <Tooltip title={t('here')}><IconButton onClick={locate} aria-label={t('here')} color="primary"><MyLocationIcon /></IconButton></Tooltip>
      </Box>
      {error && <Typography role="alert" variant="body2" color="error" sx={{ mt: 0.5 }}>{error}</Typography>}
    </Box>
  );
}
