import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Typography, Button, Card, CardContent, Chip, LinearProgress, Alert, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Grid, IconButton, Tooltip, Stack, CircularProgress, Autocomplete, ButtonBase,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import EditCalendarOutlinedIcon from '@mui/icons-material/EditCalendarOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import UndoIcon from '@mui/icons-material/Undo';
import { cropsApi } from '../services/api';
import { getPreferences } from '../services/preferences';
import { useCopy, pick, DISTRICTS, districtName } from '../i18n';
import { STATUS, addDays, fmtDate, todayIso, isoDate, daysBetween, earliestAllowed } from './cropCopy';
import ScreenHeader from '../ui/ScreenHeader';
import EmptyState from '../ui/EmptyState';
import { Sprout, StageArt, CropArt } from '../ui/Illustrations';
import ReadAloud from '../ui/ReadAloud';

const COPY = {
  en: {
    title: 'My crops', short: 'Record each stage with a photo.', intro: 'Record each growth stage with a photo. Kisaan AI checks the timing against the Jharkhand crop calendar and tells you what to do when a stage is early or late.',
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
    sowing: 'Sowing', sownDone: 'Sown on {date}', next: 'Next step', inDays: 'in {n} days', inDay: 'tomorrow', now: 'Now', late: 'Late', early: 'If you already see it, you can record it now.',
    around: 'Around {from} – {to}. Take a photo when you see it.', comeBack: 'Not yet: this stage starts around {date}. Come back then and take a photo.',
    allDone: 'All stages recorded. Well done!', overdueSay: 'This stage is late. Take a photo now if you see it.',
    editSown: 'Change sowing date', editSownHelp: 'Choose the day you actually sowed. You can change it until the first stage is recorded.',
    dateRange: 'Choose a day from {from} to today.', when: 'When did you sow?', today: 'Today', yesterday: 'Yesterday', weekAgo: '1 week ago', otherDay: 'Other day',
    howBig: 'How big is the field?', whichCrop: 'Which crop?',
    say: '{crop}. Sown on {date}. Day {n}. Next: {stage}, {when}.', sayDone: '{crop}. Sown on {date}. All stages recorded.',
  },
  hi: {
    title: 'मेरी फसलें', short: 'हर चरण फ़ोटो के साथ दर्ज करें।', intro: 'हर बढ़वार चरण को फ़ोटो के साथ दर्ज करें। ऐप झारखंड फसल कैलेंडर से समय मिलाता है और चरण जल्दी या देर से हो तो उपाय बताता है।',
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
    sowing: 'बुवाई', sownDone: '{date} को बोई', next: 'अगला काम', inDays: '{n} दिन बाद', inDay: 'कल', now: 'अभी', late: 'देर हो रही है', early: 'अगर अभी से दिख रहा है तो अभी दर्ज कर सकते हैं।',
    around: 'लगभग {from} – {to}। जब दिखे तब फ़ोटो लें।', comeBack: 'अभी नहीं: यह चरण लगभग {date} से शुरू होगा। तब आकर फ़ोटो लें।',
    allDone: 'सारे चरण दर्ज हो गए। बहुत बढ़िया!', overdueSay: 'यह चरण देर से है। दिख रहा हो तो अभी फ़ोटो लें।',
    editSown: 'बुवाई की तारीख बदलें', editSownHelp: 'जिस दिन असल में बुवाई की वह दिन चुनें। पहला चरण दर्ज होने तक बदल सकते हैं।',
    dateRange: '{from} से आज तक का कोई दिन चुनें।', when: 'बुवाई कब की?', today: 'आज', yesterday: 'कल', weekAgo: '1 हफ़्ता पहले', otherDay: 'दूसरा दिन',
    howBig: 'खेत कितना बड़ा है?', whichCrop: 'कौन सी फसल?',
    say: '{crop}। {date} को बोई। आज बुवाई के बाद {n}वाँ दिन। अगला काम: {stage}, {when}।', sayDone: '{crop}। {date} को बोई। सारे चरण दर्ज हो गए।',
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
            {/* Crops as pictures: tap one. */}
            <Typography id="pick-crop" sx={{ fontWeight: 700, mb: 1 }}>{t('whichCrop')}</Typography>
            <Box role="radiogroup" aria-labelledby="pick-crop" sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(4, 1fr)' } }}>
              {crops.map((c) => {
                const on = form.crop === c.key;
                return (
                  <ButtonBase key={c.key} role="radio" aria-checked={on} onClick={() => setForm({ ...form, crop: c.key })} focusRipple
                    sx={{ flexDirection: 'column', p: 1, borderRadius: 1.5, border: '2px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? 'tint.main' : 'transparent' }}>
                    <Box sx={{ width: 48 }} aria-hidden><CropArt group={c.group} /></Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.2, mt: 0.5, textAlign: 'center' }}>{pick(c.name, lang).split(' (')[0]}</Typography>
                  </ButtonBase>
                );
              })}
            </Box>
            <Typography variant="caption" color={errors.crop ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 0.75 }}>
              {errors.crop || (crop ? pick(crop.sowing, lang) : ' ')}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <DayPicker value={form.sownOn} onChange={(d) => setForm((f) => ({ ...f, sownOn: d }))} min={minSown} t={t} lang={lang} label={t('when')} />
            {errors.sownOn && <Typography variant="caption" color="error">{errors.sownOn}</Typography>}
          </Grid>
          <Grid item xs={12}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>{t('howBig')}</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
              {['0.5', '1', '2', '5'].map((a) => (
                <Chip key={a} clickable aria-pressed={form.areaAcres === a} label={`${a} ${pick({ en: 'acre', hi: 'एकड़' }, lang)}`}
                  color={form.areaAcres === a ? 'primary' : 'default'} variant={form.areaAcres === a ? 'filled' : 'outlined'}
                  onClick={() => setForm({ ...form, areaAcres: a })} sx={{ minHeight: 40, fontSize: '0.95rem' }} />
              ))}
            </Box>
            <TextField type="number" fullWidth label={t('area')} value={form.areaAcres} onChange={set('areaAcres')} required
              inputProps={{ min: 0.01, max: 200, step: 0.01, inputMode: 'decimal' }} error={!!errors.areaAcres} helperText={errors.areaAcres || ' '} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select fullWidth label={`${t('district')} (${t('optional')})`} value={form.district} onChange={set('district')}>
              <MenuItem value="">—</MenuItem>
              {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{districtName(d.value, lang)}</MenuItem>)}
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
  const earliestDay = isoDate(addDays(cycle.sownOn, earliestAllowed(stage)));
  const prevDate = prev ? prev.observedOn : cycle.sownOn;
  const minDate = earliestDay > prevDate ? earliestDay : prevDate;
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
          helperText={`${t('dateRange', { from: fmtDate(minDate, lang) })} ${date ? t('dayN', { n: daysBetween(cycle.sownOn, date) }) : ''}`} sx={{ mb: 2 }} />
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

function StageThumb({ kind, row, size = 52 }) {
  const done = row?.observedOn && row.status !== 'needs_photo_check';
  const bad = row && (row.status === 'overdue' || row.status === 'needs_photo_check');
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0, opacity: !row || done || bad || row.status === 'due' ? 1 : 0.55 }}>
      <StageArt kind={kind} />
      {(done || bad) && (
        <Box sx={{ position: 'absolute', right: -4, bottom: -4, bgcolor: 'background.paper', borderRadius: '50%', display: 'flex' }}>
          {done ? <CheckCircleIcon color={!row.status || row.status === 'on_time' ? 'success' : 'warning'} sx={{ fontSize: 22 }} />
            : <ErrorOutlineIcon color="error" sx={{ fontSize: 22 }} />}
        </Box>
      )}
    </Box>
  );
}

// "When" for the next stage, in words a farmer can act on.
function nextWhen(cycle, row, t) {
  const startsIn = earliestAllowed(row) - cycle.dayAfterSowing;
  const usualIn = row.start - cycle.dayAfterSowing;
  const inDays = usualIn === 1 ? t('inDay') : t('inDays', { n: Math.max(usualIn, 1) });
  if (startsIn > 0) return { canRecord: false, big: inDays };
  if (usualIn > 0) return { canRecord: true, early: true, big: inDays };
  if (row.status === 'overdue') return { canRecord: true, big: t('late') };
  return { canRecord: true, big: t('now') };
}

function SownDateDialog({ cycle, crop, onClose, onSaved, t, lang }) {
  const [date, setDate] = useState(cycle.sownOn);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const longest = crop ? crop.stages[crop.stages.length - 1].end + 60 : 400;
  const min = isoDate(addDays(todayIso(), -longest));
  const save = async () => {
    if (!date || date > todayIso()) return setError(t('errors.sownFuture'));
    if (date < min) return setError(t('errors.sownOld'));
    setBusy(true);
    try { onSaved(await cropsApi.update(cycle.id, { sownOn: date })); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{t('editSown')}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('editSownHelp')}</Typography>
        <DayPicker value={date} onChange={setDate} min={min} t={t} lang={lang} />
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button variant="contained" onClick={save} disabled={busy}>{t('save')}</Button>
      </DialogActions>
    </Dialog>
  );
}

// Quick choices first (today / yesterday / a week ago), a calendar only if needed.
function DayPicker({ value, onChange, min, t, lang, label }) {
  const quick = [['today', 0], ['yesterday', 1], ['weekAgo', 7]]
    .map(([k, n]) => [k, isoDate(addDays(todayIso(), -n))]).filter(([, d]) => !min || d >= min);
  const isQuick = quick.some(([, d]) => d === value);
  const [other, setOther] = useState(!isQuick);
  return (
    <Box>
      {label && <Typography sx={{ fontWeight: 700, mb: 1 }}>{label}</Typography>}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {quick.map(([k, d]) => (
          <Chip key={k} clickable aria-pressed={!other && value === d} label={t(k)}
            color={!other && value === d ? 'primary' : 'default'} variant={!other && value === d ? 'filled' : 'outlined'}
            onClick={() => { setOther(false); onChange(d); }} sx={{ minHeight: 40, fontSize: '0.95rem', px: 0.5 }} />
        ))}
        <Chip clickable aria-pressed={other} label={t('otherDay')} icon={<EventOutlinedIcon />}
          color={other ? 'primary' : 'default'} variant={other ? 'filled' : 'outlined'} onClick={() => setOther(true)} sx={{ minHeight: 40, fontSize: '0.95rem' }} />
      </Box>
      {other && (
        <TextField type="date" fullWidth sx={{ mt: 1.5 }} label={t('sownOn')} value={value} onChange={(e) => onChange(e.target.value)}
          InputLabelProps={{ shrink: true }} inputProps={{ max: todayIso(), min }}
          helperText={min ? t('dateRange', { from: fmtDate(min, lang) }) : ' '} />
      )}
      {!other && value && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{fmtDate(value, lang)}</Typography>}
    </Box>
  );
}

function CycleCard({ cycle, crop, onChange, onDelete, t, lang }) {
  const [recording, setRecording] = useState(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const next = cycle.stages.find((s) => !s.observedOn);
  const last = cycle.stages.filter((s) => s.observedOn).slice(-1)[0];
  const blockedNames = cycle.stages.filter((s) => cycle.blockingStages.includes(s.stage)).map((s) => pick(s.name, lang));
  const nothingNew = cycle.canSubmit && cycle.recorded <= cycle.submittedStages;
  const kindOf = (stage) => (crop?.stages.find((s) => s.key === stage)?.kind) || 'vegetative';
  const name = pick(crop?.name, lang) || cycle.crop;
  const when = next && nextWhen(cycle, next, t);
  const range = next && { from: fmtDate(addDays(cycle.sownOn, next.start), lang), to: fmtDate(addDays(cycle.sownOn, next.end), lang) };
  const sayText = next
    ? t('say', { crop: name, date: fmtDate(cycle.sownOn, lang), n: cycle.dayAfterSowing, stage: pick(next.name, lang), when: when.big })
      + ` ${when.canRecord ? (next.status === 'overdue' ? t('overdueSay') : `${t('around', range)}${when.early ? ` ${t('early')}` : ''}`) : t('comeBack', { date: range.from })}`
    : t('sayDone', { crop: name, date: fmtDate(cycle.sownOn, lang) });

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
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Box display="flex" gap={1.5} alignItems="center" minWidth={0}>
            <Box sx={{ width: 52, flexShrink: 0 }} aria-hidden><CropArt group={crop?.group} /></Box>
            <Box minWidth={0}>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{name}{cycle.variety ? ` · ${cycle.variety}` : ''}</Typography>
              <Typography variant="body2" color="text.secondary">
                {cycle.areaAcres} {pick({ en: 'acres', hi: 'एकड़' }, lang)}{cycle.district ? ` · ${districtName(cycle.district, lang)}` : ''}
              </Typography>
            </Box>
          </Box>
          <Box display="flex" gap={0.5}>
            <ReadAloud text={sayText} compact />
            <Tooltip title={t('deleteCycle')}>
              <IconButton size="small" onClick={() => window.confirm(t('confirmDelete')) && onDelete(cycle.id)} aria-label={t('deleteCycle')}><DeleteOutlineIcon /></IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Day counter: the one number that matters. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5 }}>
          <Box sx={{ textAlign: 'center', px: 1.5, py: 0.75, borderRadius: 2, bgcolor: 'tint.main', minWidth: 64 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.6rem', lineHeight: 1, color: 'primary.main' }}>{cycle.dayAfterSowing}</Typography>
            <Typography variant="caption" color="text.secondary">{t('days')}</Typography>
          </Box>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <LinearProgress variant="determinate" value={(cycle.recorded / cycle.total) * 100} sx={{ height: 10, borderRadius: 2 }}
              aria-label={t('progress', { done: cycle.recorded, total: cycle.total })} />
            <Typography variant="caption" color="text.secondary">{t('progress', { done: cycle.recorded, total: cycle.total })}</Typography>
          </Box>
        </Box>

        {/* Next step, big and clear. */}
        {next ? (
          <Box sx={{
            mt: 2, p: 1.75, borderRadius: 2, display: 'flex', gap: 1.5, alignItems: 'center',
            bgcolor: next.status === 'overdue' ? 'rgba(211,47,47,0.08)' : 'tint.main', border: '1px solid',
            borderColor: next.status === 'overdue' ? 'error.main' : 'transparent',
          }}>
            <Box sx={{ width: 76, flexShrink: 0 }} aria-hidden><StageArt kind={kindOf(next.stage)} /></Box>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>{t('next')}</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.25 }}>{pick(next.name, lang)}</Typography>
              <Typography sx={{ fontWeight: 800, color: next.status === 'overdue' ? 'error.main' : 'primary.main' }}>{when.big}</Typography>
              <Typography variant="body2" color="text.secondary">
                {when.canRecord ? (next.status === 'overdue' ? t('overdueSay') : `${t('around', range)}${when.early ? ` ${t('early')}` : ''}`) : t('comeBack', { date: range.from })}
              </Typography>
              {when.canRecord && (
                <Button variant="contained" startIcon={<PhotoCameraOutlinedIcon />} onClick={() => setRecording(next)} disabled={busy} sx={{ mt: 1 }}>
                  {t('record')}
                </Button>
              )}
            </Box>
          </Box>
        ) : (
          <Alert severity="success" sx={{ mt: 2 }}>{t('allDone')}</Alert>
        )}

        {/* Timeline: a picture per stage. */}
        <Stack spacing={0} sx={{ mt: 2 }}>
          <TimelineRow art={<StageThumb kind="sowing" row={{ observedOn: cycle.sownOn, status: 'on_time' }} />} last={false} done
            title={t('sowing')} sub={t('sownDone', { date: fmtDate(cycle.sownOn, lang) })}
            action={!cycle.recorded && (
              <Button size="small" startIcon={<EditCalendarOutlinedIcon />} onClick={() => setEditing(true)}>{t('editSown')}</Button>
            )} />
          {cycle.stages.map((row, i) => {
            const st = STATUS[row.status] || STATUS.upcoming;
            return (
              <TimelineRow key={row.stage} last={i === cycle.stages.length - 1} done={!!row.observedOn}
                art={<StageThumb kind={kindOf(row.stage)} row={row} />}
                title={<>{pick(row.name, lang)} <Chip size="small" label={pick(st, lang)} color={st.color} variant={row.observedOn ? 'filled' : 'outlined'} sx={{ ml: 0.5 }} /></>}
                sub={row.observedOn
                  ? t('seenOn', { date: fmtDate(row.observedOn, lang), n: row.day })
                  : t('usual', { a: row.start, b: row.end, from: fmtDate(addDays(cycle.sownOn, row.start), lang), to: fmtDate(addDays(cycle.sownOn, row.end), lang) })}
                action={(
                  <>
                    {row.photoUrl && (
                      <Box display="flex" gap={1} alignItems="center" mt={0.75}>
                        <Box component="img" src={row.photoUrl} alt={pick(row.name, lang)} referrerPolicy="no-referrer" sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 1.5 }} />
                        <Typography variant="caption" color={row.photoCheck === 'mismatch' ? 'error' : 'text.secondary'}>
                          {row.photoCheck === 'ok' ? t('verified') : row.photoCheck === 'mismatch' ? '' : t('unchecked')}
                        </Typography>
                      </Box>
                    )}
                    {row.advice && row.status !== 'on_time' && (
                      <Alert severity={row.status === 'overdue' || row.status === 'needs_photo_check' ? 'error' : 'warning'} sx={{ mt: 1, py: 0 }}
                        action={<ReadAloud text={pick(row.advice, lang)} compact />}>{pick(row.advice, lang)}</Alert>
                    )}
                    {last && last.stage === row.stage && (
                      <Button size="small" color="inherit" startIcon={<UndoIcon />} disabled={busy} sx={{ mt: 0.5 }}
                        onClick={() => act(() => cropsApi.removeStage(cycle.id, row.stage))}>{t('remove')}</Button>
                    )}
                  </>
                )} />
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
      {editing && (
        <SownDateDialog cycle={cycle} crop={crop} t={t} lang={lang} onClose={() => setEditing(false)}
          onSaved={(c) => { setEditing(false); onChange(c); }} />
      )}
    </Card>
  );
}

function TimelineRow({ art, title, sub, action, last, done }) {
  return (
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {art}
        {!last && <Box sx={{ flexGrow: 1, width: 3, borderRadius: 2, bgcolor: done ? 'success.light' : 'divider', my: 0.5, minHeight: 12 }} />}
      </Box>
      <Box sx={{ pb: 2, flexGrow: 1, minWidth: 0, pt: 0.5 }}>
        <Typography component="div" sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary" component="div">{sub}</Typography>
        {action}
      </Box>
    </Box>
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
      <ScreenHeader title={t('title')} subtitle={t('short')} speak={[t('title'), t('intro')]} art={<Sprout />}
        action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)} disabled={!crops.length}>{t('start')}</Button>} />
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {loading && <CircularProgress size={24} />}
      {!loading && !cycles.length && !error && (
        <EmptyState art={<Sprout />} text={t('none')} />
      )}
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
