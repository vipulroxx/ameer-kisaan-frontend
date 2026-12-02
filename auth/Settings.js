import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField, Alert, Divider, IconButton, InputAdornment,
  MenuItem, ToggleButton, ToggleButtonGroup, Snackbar, List, ListItemButton, ListItemIcon, ListItemText,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { authApi } from '../services/api';
import { getPreferences, savePreferences, resetPreferences } from '../services/preferences';
import { passwordChecks as baseChecks } from '../utils/validators';
import { useCopy, DISTRICTS } from '../i18n';

const COPY = {
  en: {
    title: 'Settings', subtitle: 'Manage your password, language, preferences and data.',
    nav: { security: 'Password', preferences: 'Language & preferences', sessions: 'Sign-in & devices', privacy: 'Privacy & your data', about: 'About' },
    pw: {
      title: 'Change password', subtitle: "Use a password you don't use on any other site. Changing it signs you out everywhere except here.",
      current: 'Current password', next: 'New password', confirm: 'Confirm new password', saving: 'Saving…', change: 'Change password',
      done: 'Password changed. Every other device has been signed out.', yours: 'Your new password', show: 'Show password', hide: 'Hide password',
      common: 'Very common passwords such as “password123” are also refused.',
      checks: { length: 'At least 10 characters', lettersNumbers: 'Has letters and numbers', notEmail: 'Does not contain your email name', match: 'Both new passwords match' },
    },
    prefs: {
      title: 'Language & preferences', subtitle: 'Saved on this device only, so a shared phone can be set up differently for each person.',
      lang: 'App language', langHelp: 'Every screen and Kisaan AI answers use this language.',
      start: 'Start screen', startHelp: 'The screen you land on after signing in.',
      district: 'Your district', districtHelp: 'Used for the weather forecast and local answers from Kisaan AI.', none: 'Not set',
      reset: 'Reset to defaults', saved: 'Preference saved on this device', wasReset: 'Preferences reset',
    },
    sessions: {
      title: 'Sign-in & devices', signOut: 'Sign out of this device',
      body: 'You stay signed in on this device until you sign out, or for 7 days after you last used it. If you used a shared or borrowed phone, sign out when you finish. To sign out a device you no longer have, change your password above: that signs out every other device at once.',
    },
    privacy: {
      title: 'Privacy & your data', subtitle: 'What Ameer Kisaan keeps and who can see it.',
      items: [
        ['Aadhaar and PAN', 'Encrypted when stored and only ever shown masked.'],
        ['Issue reports and crop progress', 'Your report, stage photos, name and mobile number are seen by agriculture officers so they can call you back.'],
        ['Kisaan AI questions', 'Kept for 90 days so you can see past answers, with phone numbers, emails, Aadhaar and PAN numbers removed first. Web searches send only the question text, never your name.'],
        ['Forum posts', 'Visible to every signed-in member under your name.'],
        ['Inventory and crop tracker', 'Private to your account until you send a crop report.'],
      ],
    },
    about: {
      title: 'About Ameer Kisaan', ask: 'Ask Kisaan AI', home: 'Visit the home page',
      body: "Free tools for farmers in Jharkhand: weather and crop advice, a crop tracker, issue reporting to agriculture officers, government schemes, inventory and a community forum. Kisaan AI answers from the app's guides and trusted web sources and shows where each answer came from; always confirm chemical use with your local agriculture officer.",
    },
  },
  hi: {
    title: 'सेटिंग्स', subtitle: 'पासवर्ड, भाषा, पसंद और अपना डेटा सँभालें।',
    nav: { security: 'पासवर्ड', preferences: 'भाषा और पसंद', sessions: 'लॉग इन और डिवाइस', privacy: 'निजता और आपका डेटा', about: 'जानकारी' },
    pw: {
      title: 'पासवर्ड बदलें', subtitle: 'ऐसा पासवर्ड रखें जो किसी और साइट पर न हो। बदलने पर इस डिवाइस को छोड़कर बाकी सब जगह से लॉग आउट हो जाएगा।',
      current: 'मौजूदा पासवर्ड', next: 'नया पासवर्ड', confirm: 'नया पासवर्ड दोबारा', saving: 'सहेजा जा रहा है…', change: 'पासवर्ड बदलें',
      done: 'पासवर्ड बदल गया। बाकी सभी डिवाइस से लॉग आउट कर दिया गया है।', yours: 'आपका नया पासवर्ड', show: 'पासवर्ड दिखाएँ', hide: 'पासवर्ड छिपाएँ',
      common: '“password123” जैसे बहुत आम पासवर्ड भी नहीं चलेंगे।',
      checks: { length: 'कम से कम 10 अक्षर', lettersNumbers: 'अक्षर और अंक दोनों', notEmail: 'ईमेल का नाम शामिल न हो', match: 'दोनों नए पासवर्ड एक जैसे' },
    },
    prefs: {
      title: 'भाषा और पसंद', subtitle: 'सिर्फ़ इसी डिवाइस पर सहेजा जाता है, ताकि साझा फ़ोन पर हर व्यक्ति अलग सेट कर सके।',
      lang: 'ऐप की भाषा', langHelp: 'हर स्क्रीन और किसान AI के जवाब इसी भाषा में होंगे।',
      start: 'शुरुआती स्क्रीन', startHelp: 'लॉग इन के बाद यही स्क्रीन खुलेगी।',
      district: 'आपका ज़िला', districtHelp: 'मौसम पूर्वानुमान और किसान AI के स्थानीय जवाबों के लिए।', none: 'नहीं चुना',
      reset: 'पहले जैसा करें', saved: 'पसंद इस डिवाइस पर सहेजी गई', wasReset: 'पसंद पहले जैसी कर दी गई',
    },
    sessions: {
      title: 'लॉग इन और डिवाइस', signOut: 'इस डिवाइस से लॉग आउट करें',
      body: 'आप इस डिवाइस पर तब तक लॉग इन रहेंगे जब तक लॉग आउट न करें, या आख़िरी इस्तेमाल के 7 दिन तक। साझा या उधार फ़ोन पर काम ख़त्म होते ही लॉग आउट करें। खोया हुआ डिवाइस लॉग आउट करने के लिए ऊपर पासवर्ड बदलें: इससे बाकी सभी डिवाइस एक साथ लॉग आउट हो जाते हैं।',
    },
    privacy: {
      title: 'निजता और आपका डेटा', subtitle: 'अमीर किसान क्या रखता है और कौन देख सकता है।',
      items: [
        ['आधार और PAN', 'एन्क्रिप्ट करके रखा जाता है और हमेशा छिपा हुआ दिखता है।'],
        ['समस्या रिपोर्ट और फसल प्रगति', 'आपकी रिपोर्ट, चरणों की फ़ोटो, नाम और मोबाइल नंबर कृषि अधिकारी देखते हैं ताकि वे आपको फ़ोन कर सकें।'],
        ['किसान AI के सवाल', '90 दिन तक रखे जाते हैं ताकि पुराने जवाब देख सकें; फ़ोन, ईमेल, आधार और PAN नंबर पहले हटा दिए जाते हैं। वेब खोज में सिर्फ़ सवाल जाता है, आपका नाम कभी नहीं।'],
        ['चौपाल की पोस्ट', 'सभी लॉग इन सदस्यों को आपके नाम के साथ दिखती हैं।'],
        ['भंडार और फसल ट्रैकर', 'फसल रिपोर्ट भेजने तक सिर्फ़ आपके खाते में निजी।'],
      ],
    },
    about: {
      title: 'अमीर किसान के बारे में', ask: 'किसान AI से पूछें', home: 'होम पेज देखें',
      body: 'झारखंड के किसानों के लिए निःशुल्क सुविधाएँ: मौसम और फसल सलाह, फसल ट्रैकर, कृषि अधिकारियों को समस्या रिपोर्ट, सरकारी योजनाएँ, भंडार और किसान चौपाल। किसान AI ऐप की गाइड और भरोसेमंद वेब स्रोतों से जवाब देता है और हर जवाब का स्रोत दिखाता है; रासायनिक दवा के इस्तेमाल की पुष्टि हमेशा स्थानीय कृषि अधिकारी से करें।',
    },
  },
};

const SECTIONS = [
  { id: 'security', icon: <LockOutlinedIcon fontSize="small" /> },
  { id: 'preferences', icon: <TuneOutlinedIcon fontSize="small" /> },
  { id: 'sessions', icon: <DevicesOutlinedIcon fontSize="small" /> },
  { id: 'privacy', icon: <ShieldOutlinedIcon fontSize="small" /> },
  { id: 'about', icon: <InfoOutlinedIcon fontSize="small" /> },
];

function Section({ id, title, subtitle, icon, children }) {
  return (
    <Card id={id} sx={{ scrollMarginTop: 16 }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
          <Typography variant="h6">{title}</Typography>
        </Box>
        {subtitle && <Typography variant="body2" color="text.secondary" mb={2}>{subtitle}</Typography>}
        {children}
      </CardContent>
    </Card>
  );
}

// Same rules as app/core/security.py (see utils/validators.js), plus "both match".
function passwordChecks(pw, confirm, email) {
  return { ...baseChecks(pw, email), match: !!pw && pw === confirm };
}

function PasswordField({ label, value, onChange, autoComplete, show, onToggle, t }) {
  return (
    <TextField
      label={label} type={show ? 'text' : 'password'} autoComplete={autoComplete} fullWidth margin="dense"
      value={value} onChange={(e) => onChange(e.target.value)} required inputProps={{ maxLength: 128 }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={onToggle} edge="end" aria-label={show ? t('pw.hide') : t('pw.show')}>
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

function PasswordSection({ email, t }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const checks = passwordChecks(next, confirm, email);
  const ready = current && Object.values(checks).every(Boolean);

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setStatus(null);
    try {
      await authApi.changePassword(current, next);
      setStatus({ type: 'success', text: t('pw.done') });
      setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };
  const field = (label, value, set, ac) => (
    <PasswordField label={label} value={value} onChange={set} autoComplete={ac} show={show} onToggle={() => setShow((x) => !x)} t={t} />
  );

  return (
    <Section id="security" title={t('pw.title')} icon={<LockOutlinedIcon />} subtitle={t('pw.subtitle')}>
      <Grid container spacing={3} component="form" onSubmit={submit}>
        <Grid item xs={12} md={7}>
          {status && <Alert severity={status.type} sx={{ mb: 1 }}>{status.text}</Alert>}
          {field(t('pw.current'), current, setCurrent, 'current-password')}
          {field(t('pw.next'), next, setNext, 'new-password')}
          {field(t('pw.confirm'), confirm, setConfirm, 'new-password')}
          <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={busy || !ready}>
            {busy ? t('pw.saving') : t('pw.change')}
          </Button>
        </Grid>
        <Grid item xs={12} md={5}>
          <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" mb={1}>{t('pw.yours')}</Typography>
            {Object.entries(checks).map(([k, ok]) => (
              <Box key={k} display="flex" alignItems="center" gap={1} py={0.4}>
                {ok ? <CheckCircleIcon fontSize="small" color="success" /> : <RadioButtonUncheckedIcon fontSize="small" color="disabled" />}
                <Typography variant="body2" color={ok ? 'text.primary' : 'text.secondary'}>{t(`pw.checks.${k}`)}</Typography>
              </Box>
            ))}
            <Typography variant="caption" color="text.secondary" display="block" mt={1}>{t('pw.common')}</Typography>
          </Box>
        </Grid>
      </Grid>
    </Section>
  );
}

function Row({ title, help, children }) {
  return (
    <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2}>
      <Box sx={{ flex: '1 1 260px' }}>
        <Typography fontWeight={600}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">{help}</Typography>
      </Box>
      {children}
    </Box>
  );
}

function PreferencesSection({ tabs, t, lang, setLang }) {
  const [prefs, setPrefs] = useState(getPreferences);
  const [toast, setToast] = useState('');
  const update = (changes) => { setPrefs(savePreferences(changes)); setToast(t('prefs.saved')); };

  return (
    <Section id="preferences" title={t('prefs.title')} icon={<TuneOutlinedIcon />} subtitle={t('prefs.subtitle')}>
      <Box display="flex" flexDirection="column" gap={3}>
        <Row title={t('prefs.lang')} help={t('prefs.langHelp')}>
          <ToggleButtonGroup exclusive size="small" value={lang} aria-label={t('prefs.lang')}
            onChange={(e, v) => { if (v) { setLang(v); setToast(t('prefs.saved')); } }}>
            <ToggleButton value="hi">हिन्दी</ToggleButton>
            <ToggleButton value="en">English</ToggleButton>
          </ToggleButtonGroup>
        </Row>
        <Divider />
        <Row title={t('prefs.start')} help={t('prefs.startHelp')}>
          <TextField select size="small" value={tabs.some((x) => x.key === prefs.startTab) ? prefs.startTab : 'weather'}
            onChange={(e) => update({ startTab: e.target.value })} sx={{ minWidth: 220 }} inputProps={{ 'aria-label': t('prefs.start') }}>
            {tabs.map((x) => <MenuItem key={x.key} value={x.key}>{x.label}</MenuItem>)}
          </TextField>
        </Row>
        <Divider />
        <Row title={t('prefs.district')} help={t('prefs.districtHelp')}>
          <TextField select size="small" value={prefs.district || ''} onChange={(e) => update({ district: e.target.value })}
            sx={{ minWidth: 220 }} inputProps={{ 'aria-label': t('prefs.district') }}>
            <MenuItem value="">{t('prefs.none')}</MenuItem>
            {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{d[lang]}</MenuItem>)}
          </TextField>
        </Row>
        <Box>
          <Button size="small" onClick={() => { setPrefs(resetPreferences()); setToast(t('prefs.wasReset')); }}>{t('prefs.reset')}</Button>
        </Box>
      </Box>
      <Snackbar open={!!toast} autoHideDuration={2500} onClose={() => setToast('')} message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ mb: 8 }} />
    </Section>
  );
}

function SessionsSection({ onLogout, t }) {
  return (
    <Section id="sessions" title={t('sessions.title')} icon={<DevicesOutlinedIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>{t('sessions.body')}</Typography>
      <Button variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={onLogout}>{t('sessions.signOut')}</Button>
    </Section>
  );
}

function PrivacySection({ t }) {
  return (
    <Section id="privacy" title={t('privacy.title')} icon={<ShieldOutlinedIcon />} subtitle={t('privacy.subtitle')}>
      {t('privacy.items').map(([title, text], i) => (
        <Box key={title}>
          {i > 0 && <Divider />}
          <Box py={1.25}>
            <Typography fontWeight={600}>{title}</Typography>
            <Typography variant="body2" color="text.secondary">{text}</Typography>
          </Box>
        </Box>
      ))}
    </Section>
  );
}

function AboutSection({ t }) {
  const navigate = useNavigate();
  return (
    <Section id="about" title={t('about.title')} icon={<InfoOutlinedIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>{t('about.body')}</Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <Button variant="outlined" onClick={() => navigate('/app/assistant')}>{t('about.ask')}</Button>
        <Button onClick={() => navigate('/')}>{t('about.home')}</Button>
      </Box>
    </Section>
  );
}

const Settings = ({ user, tabs = [], onLogout }) => {
  const { t, lang, setLang } = useCopy(COPY);
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Box>
      <Typography variant="h5">{t('title')}</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>{t('subtitle')}</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Card sx={{ position: 'sticky', top: 16 }}>
            <List dense disablePadding sx={{ py: 1 }}>
              {SECTIONS.map((s) => (
                <ListItemButton key={s.id} onClick={() => jump(s.id)}>
                  <ListItemIcon sx={{ minWidth: 36 }}>{s.icon}</ListItemIcon>
                  <ListItemText primary={t(`nav.${s.id}`)} />
                </ListItemButton>
              ))}
            </List>
          </Card>
        </Grid>
        <Grid item xs={12} md={9} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <PasswordSection email={user?.email} t={t} />
          <PreferencesSection tabs={tabs} t={t} lang={lang} setLang={setLang} />
          <SessionsSection onLogout={onLogout} t={t} />
          <PrivacySection t={t} />
          <AboutSection t={t} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
