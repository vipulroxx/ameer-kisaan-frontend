import React, { useEffect, useRef, useState } from 'react';
import {
  Box, Typography, TextField, MenuItem, Button, Alert, Card, CardContent, Chip, Grid, CircularProgress, Autocomplete,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import { reportsApi, cropsApi } from '../services/api';
import { getPreferences } from '../services/preferences';
import { useCopy, pick, DISTRICTS, districtName } from '../i18n';
import { RISKS } from './riskData';
import { CROP_OPTIONS } from '../auth/userDisplay';
import ScreenHeader from '../ui/ScreenHeader';
import EmptyState from '../ui/EmptyState';
import { Inspect } from '../ui/Illustrations';

export const CATEGORY_LABELS = {
  ...Object.fromEntries(RISKS.map((r) => [r.key, { en: r.en, hi: r.hi }])),
  crop_progress: { en: 'Crop timeline review', hi: 'फसल समय-रेखा समीक्षा' },
  other: { en: 'Other', hi: 'अन्य' },
};
export const SEVERITY_LABELS = {
  low: { en: 'Low', hi: 'कम' }, medium: { en: 'Medium', hi: 'मध्यम' }, high: { en: 'High', hi: 'ज़्यादा' }, critical: { en: 'Critical', hi: 'गंभीर' },
};
export const STATUS_LABELS = {
  open: { en: 'Open', hi: 'खुली', color: 'warning' }, in_review: { en: 'In review', hi: 'जाँच में', color: 'info' },
  resolved: { en: 'Resolved', hi: 'हल हुई', color: 'success' }, rejected: { en: 'Closed', hi: 'बंद', color: 'default' },
};

const COPY = {
  en: {
    title: 'Report a crop issue', intro: 'An agriculture officer reviews every report. Photos are checked, stripped of location data and kept private to you and officers.',
    crop: 'Crop', category: 'Type of problem', severity: 'How serious?', description: 'What is happening?',
    descriptionHelp: 'Since when, how much of the field, what you have already tried. At least 10 characters.',
    district: 'District', photos: 'Add photos ({n}/{max})', submit: 'Send report', sending: 'Sending…',
    done: 'Report sent. An agriculture officer will review it; the reply appears below.',
    mine: 'My reports', none: 'No reports yet.', officer: 'Officer',
    errors: {
      crop: 'Enter the crop.', description: 'Describe the problem in at least 10 characters.', maxPhotos: 'Choose at most {max} photos.',
      big: '{name} is larger than {mb} MB.', type: '{name} is not a JPG, PNG or WebP photo.',
    },
  },
  hi: {
    title: 'फसल की समस्या दर्ज करें', intro: 'हर शिकायत कृषि अधिकारी देखते हैं। फ़ोटो की जाँच होती है, उसकी लोकेशन जानकारी हटाई जाती है और वह सिर्फ़ आप और अधिकारी देख सकते हैं।',
    crop: 'फसल', category: 'समस्या का प्रकार', severity: 'कितनी गंभीर?', description: 'क्या हो रहा है?',
    descriptionHelp: 'कब से, कितने खेत में, अब तक क्या किया। कम से कम 10 अक्षर।',
    district: 'ज़िला', photos: 'फ़ोटो जोड़ें ({n}/{max})', submit: 'शिकायत भेजें', sending: 'भेज रहे हैं…',
    done: 'शिकायत भेज दी गई। कृषि अधिकारी देखेंगे; जवाब नीचे दिखेगा।',
    mine: 'मेरी शिकायतें', none: 'अभी कोई शिकायत नहीं।', officer: 'अधिकारी',
    errors: {
      crop: 'फसल लिखें।', description: 'समस्या कम से कम 10 अक्षरों में लिखें।', maxPhotos: 'ज़्यादा से ज़्यादा {max} फ़ोटो चुनें।',
      big: '{name} {mb} MB से बड़ी है।', type: '{name} JPG, PNG या WebP फ़ोटो नहीं है।',
    },
  },
};

const MAX_PHOTOS = 4;
const MAX_MB = 5;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const FORM_CATEGORIES = [...RISKS.map((r) => r.key), 'other'];
const blank = () => ({ crop: '', category: 'pest', severity: 'medium', description: '', district: getPreferences().district || '' });

const IssueReports = ({ prefill }) => {
  const { t, lang } = useCopy(COPY);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [photos, setPhotos] = useState([]);
  const [reports, setReports] = useState([]);
  const [cropNames, setCropNames] = useState(CROP_OPTIONS);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const top = useRef(null);

  useEffect(() => {
    reportsApi.mine().then(setReports).catch((e) => setMessage({ type: 'error', text: e.message })).finally(() => setLoading(false));
    cropsApi.calendar().then((c) => setCropNames([...new Set([...c.crops.map((x) => pick(x.name, lang)), ...CROP_OPTIONS])])).catch(() => {});
  }, [lang]);

  useEffect(() => {
    if (prefill?.category) {
      setForm((f) => ({ ...f, category: prefill.category, severity: ['natural_calamity', 'bribery', 'biohazard'].includes(prefill.category) ? 'high' : f.severity }));
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [prefill]);

  const pickPhotos = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    const all = [...photos, ...files];
    const wrong = files.find((f) => !TYPES.includes(f.type));
    const big = files.find((f) => f.size > MAX_MB * 1024 * 1024);
    if (all.length > MAX_PHOTOS) setMessage({ type: 'error', text: t('errors.maxPhotos', { max: MAX_PHOTOS }) });
    else if (wrong) setMessage({ type: 'error', text: t('errors.type', { name: wrong.name }) });
    else if (big) setMessage({ type: 'error', text: t('errors.big', { name: big.name, mb: MAX_MB }) });
    else { setPhotos(all); setMessage(null); }
  };

  const validate = () => {
    const e = {};
    if (!form.crop.trim()) e.crop = t('errors.crop');
    if (form.description.trim().length < 10) e.description = t('errors.description');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const created = await reportsApi.create({ ...form, crop: form.crop.trim(), description: form.description.trim(), photos });
      setReports((prev) => [created, ...prev]);
      setForm(blank());
      setPhotos([]);
      setMessage({ type: 'success', text: t('done') });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }); };

  return (
    <>
    <ScreenHeader title={t('title')} subtitle={t('intro')} art={<Inspect />} />
    <Box ref={top} sx={{ p: { xs: 2, sm: 3 }, backgroundColor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider', scrollMarginTop: 16 }}>
      {message && <Alert severity={message.type} sx={{ my: 2 }} onClose={() => setMessage(null)}>{message.text}</Alert>}
      <Box component="form" onSubmit={submit} noValidate sx={{ mt: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Autocomplete freeSolo options={cropNames} inputValue={form.crop}
              onInputChange={(e, v) => { setForm((f) => ({ ...f, crop: v.slice(0, 60) })); setErrors((x) => ({ ...x, crop: '' })); }}
              renderInput={(params) => <TextField {...params} label={t('crop')} required error={!!errors.crop} helperText={errors.crop || ' '} />} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select label={t('category')} value={form.category} onChange={set('category')} fullWidth helperText=" ">
              {FORM_CATEGORIES.map((v) => <MenuItem key={v} value={v}>{pick(CATEGORY_LABELS[v], lang)}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select label={t('severity')} value={form.severity} onChange={set('severity')} fullWidth helperText=" ">
              {Object.keys(SEVERITY_LABELS).map((v) => <MenuItem key={v} value={v}>{pick(SEVERITY_LABELS[v], lang)}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={8}>
            <TextField label={t('description')} value={form.description} onChange={set('description')} required fullWidth multiline minRows={3}
              inputProps={{ maxLength: 2000 }} error={!!errors.description} helperText={errors.description || t('descriptionHelp')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select label={`${t('district')} (${t('optional')})`} value={form.district} onChange={set('district')} fullWidth>
              <MenuItem value="">—</MenuItem>
              {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{d[lang]}</MenuItem>)}
            </TextField>
          </Grid>
          {photos.length > 0 && (
            <Grid item xs={12} sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {photos.map((p, i) => (
                <Chip key={`${p.name}-${i}`} label={p.name} onDelete={() => setPhotos(photos.filter((_, j) => j !== i))} deleteIcon={<CloseIcon />} />
              ))}
            </Grid>
          )}
          <Grid item xs={12} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button variant="outlined" component="label" startIcon={<AddPhotoAlternateOutlinedIcon />} disabled={photos.length >= MAX_PHOTOS}
              sx={{ flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
              {t('photos', { n: photos.length, max: MAX_PHOTOS })}
              <input hidden type="file" accept={TYPES.join(',')} multiple onChange={pickPhotos} />
            </Button>
            <Button type="submit" variant="contained" sx={{ flex: { xs: '1 1 100%', sm: '0 0 auto' } }} disabled={busy}>
              {busy ? t('sending') : t('submit')}
            </Button>
          </Grid>
        </Grid>
      </Box>

      <Typography variant="h6" sx={{ mt: 4, fontWeight: 700 }} gutterBottom>{t('mine')}</Typography>
      {loading && <CircularProgress size={24} />}
      {!loading && reports.length === 0 && <EmptyState art={<Inspect />} text={t('none')} />}
      <Grid container spacing={2}>
        {reports.map((r) => {
          const st = STATUS_LABELS[r.status] || STATUS_LABELS.open;
          return (
            <Grid item xs={12} md={6} key={r.id}>
              <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography variant="subtitle1">
                      <b>{r.crop}</b> · {pick(CATEGORY_LABELS[r.category], lang) || r.category} · {pick(SEVERITY_LABELS[r.severity], lang) || r.severity}
                    </Typography>
                    <Chip size="small" label={st[lang]} color={st.color} />
                  </Box>
                  <Typography variant="body2" sx={{ my: 1, whiteSpace: 'pre-line' }}>{r.description}</Typography>
                  {r.adminNote && <Alert severity="info" sx={{ my: 1 }}>{t('officer')}: {r.adminNote}</Alert>}
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {r.photoUrls.map((u) => (
                      <img key={u} src={u} alt="" referrerPolicy="no-referrer"
                        style={{ width: 'clamp(72px, 22vw, 96px)', height: 'clamp(72px, 22vw, 96px)', objectFit: 'cover', borderRadius: 6 }} />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(r.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN')}{r.district ? ` · ${districtName(r.district, lang)}` : ''}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
    </>
  );
};

export default IssueReports;
