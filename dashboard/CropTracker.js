import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Typography, Button, Card, CardContent, Chip, LinearProgress, Alert, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Grid, IconButton, Tooltip, Stack, CircularProgress, Autocomplete,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import UndoIcon from '@mui/icons-material/Undo';
import { cropsApi } from '../services/api';
import { getPreferences } from '../services/preferences';
import { useCopy, pick, DISTRICTS, districtName } from '../i18n';
import { STATUS, addDays, fmtDate, todayIso, isoDate, daysBetween, earliestAllowed } from './cropCopy';

const COPY = {
  en: {
    title: 'My crops', intro: 'Record each growth stage with a photo. Kisaan AI checks the timing against the Jharkhand crop calendar and tells you what to do when a stage is early or late.',
    start: 'Start tracking a crop', none: 'No crops yet. Start tracking the crop you have sown this season.',
    sownOn: 'Sowing date', area: 'Area (acres)', variety: 'Variety', dayN: 'Day {n} after sowing',
    usual: 'Usually day {a}–{b} ({from} – {to})', seenOn: 'Seen on {date} (day {n})',
    record: 'Record this stage', recordTitle: 'Record: {stage}', observedOn: 'Date you saw this stage',
    photo: 'Photo of the crop', choosePhoto: 'Take or choose a photo', changePhoto: 'Change photo',
    photoHelp: 'Take a clear daylight photo of the plants in this field. Wrong or unclear photos are flagged and not ticked.',
    note: 'Note', remove: 'Remove this stage', progress: '{done} of {total} stages recorded',
    send: 'Send to agriculture officer', sent: 'Sent to the agriculture officer. You will see their reply under Issues → My reports.',
    blocked: 'To send, first record: {stages}.', nothingNew: 'Already sent. Record the next stage to send an update.',
    deleteCycle: 'Delete this crop record', confirmDelete: 'Delete this crop record and its photos?',
    verified: 'Photo checked', unchecked: 'Photo saved (automatic check not available for this crop)',
    errors: {
      crop: 'Choose a crop.', sownFuture: 'The sowing date cannot be in the future.', sownOld: 'This date is too long ago for this crop. Start a record for the current season.',
      area: 'Enter the area in acres (more than 0, at most 200).', date: 'Choose the date you saw this stage.',
      future: 'The date cannot be in the future.', beforePrev: 'This date is before the previous stage or the sowing date.',
      tooEarly: 'Day {n} is too early for this stage (usually day {a}–{b}). Check the stage and the sowing date.',
      photo: 'Add a photo of the crop.', photoSize: 'The photo must be smaller than 5 MB.',
    },
    contact: 'Varieties differ. Confirm with your KVK or Kisan Call Centre 1800-180-1551 (free).',
  },
  hi: {
    title: 'मेरी फसलें', intro: 'हर बढ़वार चरण को फ़ोटो के साथ दर्ज करें। ऐप झारखंड फसल कैलेंडर से समय मिलाता है और चरण जल्दी या देर से हो तो उपाय बताता है।',
    start: 'नई फसल दर्ज करें', none: 'अभी कोई फसल दर्ज नहीं। इस मौसम में बोई फसल दर्ज करें।',
    sownOn: 'बुवाई की तारीख', area: 'रकबा (एकड़)', variety: 'किस्म', dayN: 'बुवाई के बाद दिन {n}',
    usual: 'आमतौर पर दिन {a}–{b} ({from} – {to})', seenOn: '{date} को देखा (दिन {n})',
    record: 'यह चरण दर्ज करें', recordTitle: 'दर्ज करें: {stage}', observedOn: 'यह चरण किस तारीख को देखा',
    photo: 'फसल की फ़ोटो', choosePhoto: 'फ़ोटो लें या चुनें', changePhoto: 'फ़ोटो बदलें',
    photoHelp: 'इसी खेत के पौधों की दिन की रोशनी में साफ़ फ़ोटो लें। गलत या धुंधली फ़ोटो पर सही का निशान नहीं लगेगा।',
    note: 'टिप्पणी', remove: 'यह चरण हटाएँ', progress: '{total} में से {done} चरण दर्ज',
    send: 'कृषि अधिकारी को भेजें', sent: 'कृषि अधिकारी को भेज दिया गया। उनका जवाब समस्याएँ → मेरी शिकायतें में दिखेगा।',
    blocked: 'भेजने से पहले दर्ज करें: {stages}।', nothingNew: 'पहले ही भेजा जा चुका है। अगला चरण दर्ज करके फिर भेजें।',
    deleteCycle: 'यह फसल रिकॉर्ड हटाएँ', confirmDelete: 'यह फसल रिकॉर्ड और उसकी फ़ोटो हटाएँ?',
    verified: 'फ़ोटो जाँची गई', unchecked: 'फ़ोटो सहेजी गई (इस फसल की स्वचालित जाँच उपलब्ध नहीं)',
    errors: {
      crop: 'फसल चुनें।', sownFuture: 'बुवाई की तारीख आगे की नहीं हो सकती।', sownOld: 'यह तारीख इस फसल के लिए बहुत पुरानी है। इस मौसम की फसल दर्ज करें।',
      area: 'रकबा एकड़ में लिखें (0 से ज़्यादा, 200 तक)।', date: 'वह तारीख चुनें जब यह चरण देखा।',
      future: 'तारीख आगे की नहीं हो सकती।', beforePrev: 'यह तारीख पिछले चरण या बुवाई से पहले की है।',
      tooEarly: 'दिन {n} इस चरण के लिए बहुत जल्दी है (आमतौर पर दिन {a}–{b})। चरण और बुवाई की तारीख जाँचें।',
      photo: 'फसल की फ़ोटो जोड़ें।', photoSize: 'फ़ोटो 5 MB से छोटी होनी चाहिए।',
    },
    contact: 'किस्में अलग होती हैं। KVK या किसान कॉल सेंटर 1800-180-1551 (निःशुल्क) से पुष्टि करें।',
  },
};

const MAX_MB = 5;

function NewCycleDialog({ open, onClose, onCreated, crops, initialCrop, t, lang }) {
  const [form, setForm] = useState({ crop: '', sownOn: todayIso(), areaAcres: '', district: getPreferences().district || '', variety: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState('');
  useEffect(() => { if (open) { setForm((f) => ({ ...f, crop: initialCrop || f.crop })); setErrors({}); setApiError(''); } }, [open, initialCrop]);
  const crop = crops.find((c) => c.key === form.crop);
  const longest = crop ? crop.stages[crop.stages.length - 1].end + 60 : 400;
  const minSown = isoDate(addDays(todayIso(), -longest));

  const validate = () => {
    const e = {};
    if (!crop) e.crop = t('errors.crop');
    if (!form.sownOn || form.sownOn > todayIso()) e.sownOn = t('errors.sownFuture');
    else if (form.sownOn < minSown) e.sownOn = t('errors.sownOld');
    const area = Number(form.areaAcres);
    if (!(area > 0 && area <= 200)) e.areaAcres = t('errors.area');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setApiError('');
    try {
      const created = await cropsApi.create({
        crop: form.crop, sownOn: form.sownOn, areaAcres: Number(form.areaAcres),
        district: form.district || null, variety: form.variety.trim(),
      });
      onCreated(created);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ component: 'form', onSubmit: submit, noValidate: true }}>
      <DialogTitle>{t('start')}</DialogTitle>
      <DialogContent dividers>
        {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField select fullWidth label={t('crop')} value={form.crop} onChange={set('crop')} error={!!errors.crop} helperText={errors.crop || (crop ? pick(crop.sowing, lang) : ' ')} required>
              {crops.map((c) => <MenuItem key={c.key} value={c.key}>{pick(c.name, lang)} · {t(c.season)}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField type="date" fullWidth label={t('sownOn')} value={form.sownOn} onChange={set('sownOn')} required InputLabelProps={{ shrink: true }}
              inputProps={{ max: todayIso(), min: minSown }} error={!!errors.sownOn} helperText={errors.sownOn || ' '} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField type="number" fullWidth label={t('area')} value={form.areaAcres} onChange={set('areaAcres')} required
              inputProps={{ min: 0.01, max: 200, step: 0.01, inputMode: 'decimal' }} error={!!errors.areaAcres} helperText={errors.areaAcres || ' '} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select fullWidth label={`${t('district')} (${t('optional')})`} value={form.district} onChange={set('district')}>
              <MenuItem value="">—</MenuItem>
              {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{d[lang]}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Autocomplete freeSolo options={crop ? crop.varieties.split(',').map((v) => v.trim()) : []} inputValue={form.variety}
              onInputChange={(e, v) => setForm((f) => ({ ...f, variety: v.slice(0, 60) }))}
              renderInput={(params) => <TextField {...params} label={`${t('variety')} (${t('optional')})`} />} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button type="submit" variant="contained" disabled={busy}>{busy ? t('loading') : t('save')}</Button>
      </DialogActions>
    </Dialog>
  );
}

function RecordDialog({ cycle, stage, onClose, onSaved, t, lang }) {
  const prev = cycle.stages.filter((s) => s.observedOn).slice(-1)[0];
  const minDate = prev ? prev.observedOn : cycle.sownOn;
  const expected = isoDate(addDays(cycle.sownOn, stage.start));
  const [date, setDate] = useState(expected <= todayIso() ? expected : todayIso());
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_MB * 1024 * 1024) { setError(t('errors.photoSize')); return; }
    setError('');
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    if (!date) return setError(t('errors.date'));
    if (date > todayIso()) return setError(t('errors.future'));
    if (date < minDate) return setError(t('errors.beforePrev'));
    const n = daysBetween(cycle.sownOn, date);
    if (n < earliestAllowed(stage)) return setError(t('errors.tooEarly', { n, a: stage.start, b: stage.end }));
    if (!photo) return setError(t('errors.photo'));
    setBusy(true);
    setError('');
    try {
      onSaved(await cropsApi.recordStage(cycle.id, stage.stage, { observedOn: date, photo, note: note.trim() }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{t('recordTitle', { stage: pick(stage.name, lang) })}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('usual', { a: stage.start, b: stage.end, from: fmtDate(addDays(cycle.sownOn, stage.start), lang), to: fmtDate(addDays(cycle.sownOn, stage.end), lang) })}
        </Typography>
        <TextField type="date" fullWidth label={t('observedOn')} value={date} onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{ shrink: true }} inputProps={{ min: minDate, max: todayIso() }}
          helperText={date ? t('dayN', { n: daysBetween(cycle.sownOn, date) }) : ' '} sx={{ mb: 2 }} />
        <Typography variant="subtitle2" gutterBottom>{t('photo')}</Typography>
        {preview && <Box component="img" src={preview} alt="" sx={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 2, mb: 1 }} />}
        <Button component="label" variant="outlined" startIcon={<PhotoCameraOutlinedIcon />} fullWidth>
          {photo ? t('changePhoto') : t('choosePhoto')}
          <input hidden type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={choose} />
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>{t('photoHelp')}</Typography>
        <TextField fullWidth label={`${t('note')} (${t('optional')})`} value={note} onChange={(e) => setNote(e.target.value.slice(0, 300))} sx={{ mt: 2 }} multiline minRows={2} />
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button variant="contained" onClick={save} disabled={busy}>{busy ? <CircularProgress size={20} color="inherit" /> : t('save')}</Button>
      </DialogActions>
    </Dialog>
  );
}

function StageIcon({ row }) {
  if (row.observedOn && row.status !== 'needs_photo_check') return <CheckCircleIcon color={row.status === 'on_time' ? 'success' : 'warning'} />;
  if (row.status === 'overdue' || row.status === 'needs_photo_check') return <ErrorOutlineIcon color="error" />;
  return <RadioButtonUncheckedIcon color={row.status === 'due' ? 'info' : 'disabled'} />;
}

function CycleCard({ cycle, crop, onChange, onDelete, t, lang }) {
  const [recording, setRecording] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const next = cycle.stages.find((s) => !s.observedOn);
  const last = cycle.stages.filter((s) => s.observedOn).slice(-1)[0];
  const blockedNames = cycle.stages.filter((s) => cycle.blockingStages.includes(s.stage)).map((s) => pick(s.name, lang));
  const nothingNew = cycle.canSubmit && cycle.recorded <= cycle.submittedStages;

  const act = async (fn, success) => {
    setBusy(true);
    setMsg(null);
    try {
      onChange(await fn());
      if (success) setMsg({ type: 'success', text: success });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{pick(crop?.name, lang) || cycle.crop}{cycle.variety ? ` · ${cycle.variety}` : ''}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t('sownOn')}: {fmtDate(cycle.sownOn, lang)} · {t('dayN', { n: cycle.dayAfterSowing })} · {cycle.areaAcres} {lang === 'hi' ? 'एकड़' : 'acres'}
              {cycle.district ? ` · ${districtName(cycle.district, lang)}` : ''}
            </Typography>
          </Box>
          <Tooltip title={t('deleteCycle')}>
            <IconButton size="small" onClick={() => window.confirm(t('confirmDelete')) && onDelete(cycle.id)} aria-label={t('deleteCycle')}><DeleteOutlineIcon /></IconButton>
          </Tooltip>
        </Box>
        <Box sx={{ my: 1.5 }}>
          <LinearProgress variant="determinate" value={(cycle.recorded / cycle.total) * 100} sx={{ height: 8, borderRadius: 4 }} />
          <Typography variant="caption" color="text.secondary">{t('progress', { done: cycle.recorded, total: cycle.total })}</Typography>
        </Box>

        <Stack spacing={0}>
          {cycle.stages.map((row, i) => {
            const st = STATUS[row.status] || STATUS.upcoming;
            const isNext = next && next.stage === row.stage;
            return (
              <Box key={row.stage} sx={{ display: 'flex', gap: 1.5 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <StageIcon row={row} />
                  {i < cycle.stages.length - 1 && <Box sx={{ flexGrow: 1, width: 2, bgcolor: row.observedOn ? 'success.light' : 'divider', my: 0.5 }} />}
                </Box>
                <Box sx={{ pb: 2, flexGrow: 1, minWidth: 0 }}>
                  <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{pick(row.name, lang)}</Typography>
                    <Chip size="small" label={st[lang]} color={st.color} variant={row.observedOn ? 'filled' : 'outlined'} />
                  </Box>
                  <Typography variant="caption" color="text.secondary" component="div">
                    {row.observedOn
                      ? t('seenOn', { date: fmtDate(row.observedOn, lang), n: row.day })
                      : t('usual', { a: row.start, b: row.end, from: fmtDate(addDays(cycle.sownOn, row.start), lang), to: fmtDate(addDays(cycle.sownOn, row.end), lang) })}
                  </Typography>
                  {row.photoUrl && (
                    <Box display="flex" gap={1} alignItems="center" mt={0.75}>
                      <Box component="img" src={row.photoUrl} alt={pick(row.name, lang)} referrerPolicy="no-referrer" sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 1.5 }} />
                      <Typography variant="caption" color={row.photoCheck === 'mismatch' ? 'error' : 'text.secondary'}>
                        {row.photoCheck === 'ok' ? t('verified') : row.photoCheck === 'mismatch' ? '' : t('unchecked')}
                      </Typography>
                    </Box>
                  )}
                  {row.advice && row.status !== 'on_time' && (
                    <Alert severity={row.status === 'overdue' || row.status === 'needs_photo_check' ? 'error' : 'warning'} sx={{ mt: 1, py: 0 }}>{pick(row.advice, lang)}</Alert>
                  )}
                  <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                    {isNext && (
                      <Button size="small" variant={row.status === 'upcoming' ? 'outlined' : 'contained'} startIcon={<PhotoCameraOutlinedIcon />}
                        onClick={() => setRecording(row)} disabled={busy}>{t('record')}</Button>
                    )}
                    {last && last.stage === row.stage && (
                      <Button size="small" color="inherit" startIcon={<UndoIcon />} disabled={busy}
                        onClick={() => act(() => cropsApi.removeStage(cycle.id, row.stage))}>{t('remove')}</Button>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Stack>

        {msg && <Alert severity={msg.type} sx={{ mb: 1.5 }} onClose={() => setMsg(null)}>{msg.text}</Alert>}
        <Button variant="contained" color="secondary" startIcon={<SendOutlinedIcon />} fullWidth
          disabled={busy || !cycle.canSubmit || nothingNew} onClick={() => act(() => cropsApi.submit(cycle.id), t('sent'))}>
          {t('send')}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
          {!cycle.canSubmit && blockedNames.length ? t('blocked', { stages: blockedNames.join(', ') })
            : nothingNew ? t('nothingNew') : !cycle.canSubmit ? t('blocked', { stages: pick(cycle.stages[0].name, lang) }) : t('contact')}
        </Typography>
      </CardContent>
      {recording && (
        <RecordDialog cycle={cycle} stage={recording} t={t} lang={lang} onClose={() => setRecording(null)}
          onSaved={(c) => { setRecording(null); onChange(c); }} />
      )}
    </Card>
  );
}

const CropTracker = ({ startCrop, onStarted }) => {
  const { t, lang } = useCopy(COPY);
  const [crops, setCrops] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    Promise.all([cropsApi.calendar(), cropsApi.list()])
      .then(([cal, list]) => { setCrops(cal.crops); setCycles(list); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { if (startCrop) setAdding(true); }, [startCrop]);

  const byKey = useMemo(() => Object.fromEntries(crops.map((c) => [c.key, c])), [crops]);
  const replace = (c) => setCycles((list) => list.map((x) => (x.id === c.id ? c : x)));
  const remove = async (id) => {
    try {
      await cropsApi.remove(id);
      setCycles((list) => list.filter((x) => x.id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={1}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>{t('title')}</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)} disabled={!crops.length}>{t('start')}</Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('intro')}</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {loading && <CircularProgress size={24} />}
      {!loading && !cycles.length && !error && <Alert severity="info">{t('none')}</Alert>}
      <Grid container spacing={2}>
        {cycles.map((c) => (
          <Grid item xs={12} md={6} key={c.id}>
            <CycleCard cycle={c} crop={byKey[c.crop]} onChange={replace} onDelete={remove} t={t} lang={lang} />
          </Grid>
        ))}
      </Grid>
      <NewCycleDialog open={adding} crops={crops} initialCrop={startCrop} t={t} lang={lang}
        onClose={() => { setAdding(false); onStarted?.(); }}
        onCreated={(c) => { setCycles((list) => [c, ...list]); setAdding(false); onStarted?.(); }} />
    </Box>
  );
};

export default CropTracker;
