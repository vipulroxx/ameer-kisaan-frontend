import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField, Alert, Divider, IconButton, InputAdornment,
  MenuItem, ToggleButton, ToggleButtonGroup, Snackbar, List, ListItemButton, ListItemIcon, ListItemText,
  Dialog, DialogTitle, DialogContent, DialogActions,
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
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { authApi } from '../services/api';
import { getPreferences, savePreferences, resetPreferences } from '../services/preferences';
import { TEXT_SIZES, setTextSize, applyTextSize, useAppearance } from '../services/appearance';
import { passwordChecks as baseChecks } from '../utils/validators';
import { useCopy, DISTRICTS, districtName, languageOf, LANGUAGES } from '../i18n';
import ScreenHeader from '../ui/ScreenHeader';

const COPY = {
  en: {
    title: 'Settings', subtitle: 'Manage your password, language, preferences and data.',
    nav: { security: 'Password', preferences: 'Language & preferences', sessions: 'Sign-in & devices', privacy: 'Privacy & your data', about: 'About' },
    pw: {
      title: 'Change password', subtitle: "Use a password you don't use on any other site. Changing it signs you out everywhere except here.",
      current: 'Current password', next: 'New password', confirm: 'Confirm new password', saving: 'Saving…', change: 'Change password',
      done: 'Password changed. Every other device has been signed out.', yours: 'Your new password', show: 'Show password', hide: 'Hide password',
      google: 'You sign in with Google, so there is no password to remember here.',
      common: 'Very common passwords such as “password123” are also refused.',
      checks: { length: 'At least 10 characters', lettersNumbers: 'Has letters and numbers', notEmail: 'Does not contain your email name', match: 'Both new passwords match' },
    },
    prefs: {
      title: 'Language & preferences', subtitle: 'Saved on this device only, so a shared phone can be set up differently for each person.',
      lang: 'App language', langHelp: 'Every screen and Kisaan AI answers use this language.',
      aiChecked: 'AI translated this language and no speaker has checked it yet. If a dose or step looks wrong, check it in Hindi or English.',
      start: 'Start screen', startHelp: 'The screen you land on after signing in.',
      district: 'Your district', districtHelp: 'Used for the weather forecast and local answers from Kisaan AI.', none: 'Not set',
      reset: 'Reset to defaults', saved: 'Preference saved on this device', wasReset: 'Preferences reset',
      theme: 'Theme', themeHelp: 'Dark is easier on the eyes at night and saves battery on many phones.',
      themes: { system: 'Same as phone', light: 'Light', dark: 'Dark' },
      textSize: 'Text size', textSizeHelp: 'Make all text in the app bigger.', sizes: { normal: 'A', large: 'A+', larger: 'A++' },
      sizeNames: { normal: 'Normal text', large: 'Large text', larger: 'Largest text' },
    },
    sessions: {
      title: 'Sign-in & devices', signOut: 'Sign out of this device',
      body: 'You stay signed in on this device until you sign out, or for 7 days after you last used it. If you used a shared or borrowed phone, sign out when you finish. To sign out a device you no longer have, change your password above: that signs out every other device at once.',
    },
    privacy: {
      title: 'Privacy & your data', subtitle: 'What Ameer Kisaan keeps and who can see it.',
      items: [
        ['Aadhaar and PAN', 'Not collected. The app never asks for these numbers.'],
        ['Issue reports and crop progress', 'Your report, stage photos, name and mobile number (if you added one) are seen by agriculture officers so they can call you back.'],
        ['Kisaan AI questions', 'Kept for 90 days so you can see past answers, with phone numbers, emails, Aadhaar and PAN numbers removed first. Web searches send only the question text, never your name. To answer questions about your farm, Kisaan AI also reads a short summary of your crops, stock and reports, never your name, phone or email.'],
        ['Forum posts', 'Visible to every signed-in member under your name. Aadhaar, PAN, phone numbers and emails are removed automatically.'],
        ['Activity log', 'Sign-ins and important actions are logged with the device IP address for security, and deleted after one year.'],
        ['Inventory and crop tracker', 'Private to your account until you send a crop report.'],
      ],
    },
    account: {
      title: 'Delete my account', body: 'Permanently removes your account, inventory, crop tracker records, issue reports, Kisaan AI history and the photos attached to them. Forum posts stay and show as "Former member". This cannot be undone.',
      button: 'Delete my account', dialogTitle: 'Delete your account?', dialogBody: 'Enter your password to confirm. This cannot be undone.',
      dialogEmail: 'Type your email to confirm. This cannot be undone.', email: 'Your email', wrongEmail: 'That is not the email of this account.',
      password: 'Password', confirm: 'Delete permanently', cancel: 'Cancel', wrong: 'Password is incorrect.', failed: 'Could not delete the account. Please try again.',
    },
    about: {
      title: 'About Ameer Kisaan', ask: 'Ask Kisaan AI', home: 'Visit the home page', notGov: 'Ameer Kisaan is an independent app. It is not run by the Government of Jharkhand or any government department. Scheme details change: confirm them on the official portal or at your block agriculture office.',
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
      google: 'आप Google से लॉग इन करते हैं, इसलिए यहाँ कोई पासवर्ड याद रखने की ज़रूरत नहीं।',
      common: '“password123” जैसे बहुत आम पासवर्ड भी नहीं चलेंगे।',
      checks: { length: 'कम से कम 10 अक्षर', lettersNumbers: 'अक्षर और अंक दोनों', notEmail: 'ईमेल का नाम शामिल न हो', match: 'दोनों नए पासवर्ड एक जैसे' },
    },
    prefs: {
      title: 'भाषा और पसंद', subtitle: 'सिर्फ़ इसी डिवाइस पर सहेजा जाता है, ताकि साझा फ़ोन पर हर व्यक्ति अलग सेट कर सके।',
      lang: 'ऐप की भाषा', langHelp: 'हर स्क्रीन और किसान AI के जवाब इसी भाषा में होंगे।',
      aiChecked: 'इस भाषा का अनुवाद AI ने किया है और अभी किसी बोलने वाले ने इसे जाँचा नहीं है। कोई मात्रा या तरीका गलत लगे तो हिंदी या अंग्रेज़ी में देख लें।',
      start: 'शुरुआती स्क्रीन', startHelp: 'लॉग इन के बाद यही स्क्रीन खुलेगी।',
      district: 'आपका ज़िला', districtHelp: 'मौसम पूर्वानुमान और किसान AI के स्थानीय जवाबों के लिए।', none: 'नहीं चुना',
      reset: 'पहले जैसा करें', saved: 'पसंद इस डिवाइस पर सहेजी गई', wasReset: 'पसंद पहले जैसी कर दी गई',
      theme: 'थीम', themeHelp: 'रात में डार्क थीम आँखों को आराम देती है और कई फ़ोन में बैटरी बचाती है।',
      themes: { system: 'फ़ोन जैसी', light: 'हल्की', dark: 'डार्क' },
      textSize: 'अक्षरों का आकार', textSizeHelp: 'ऐप के सारे अक्षर बड़े करें।', sizes: { normal: 'अ', large: 'अ+', larger: 'अ++' },
      sizeNames: { normal: 'सामान्य अक्षर', large: 'बड़े अक्षर', larger: 'सबसे बड़े अक्षर' },
    },
    sessions: {
      title: 'लॉग इन और डिवाइस', signOut: 'इस डिवाइस से लॉग आउट करें',
      body: 'आप इस डिवाइस पर तब तक लॉग इन रहेंगे जब तक लॉग आउट न करें, या आख़िरी इस्तेमाल के 7 दिन तक। साझा या उधार फ़ोन पर काम ख़त्म होते ही लॉग आउट करें। खोया हुआ डिवाइस लॉग आउट करने के लिए ऊपर पासवर्ड बदलें: इससे बाकी सभी डिवाइस एक साथ लॉग आउट हो जाते हैं।',
    },
    privacy: {
      title: 'निजता और आपका डेटा', subtitle: 'अमीर किसान क्या रखता है और कौन देख सकता है।',
      items: [
        ['आधार और PAN', 'इन्हें नहीं लिया जाता। ऐप कभी ये नंबर नहीं माँगता।'],
        ['समस्या रिपोर्ट और फसल प्रगति', 'आपकी रिपोर्ट, चरणों की फ़ोटो, नाम और मोबाइल नंबर (अगर दिया है) कृषि अधिकारी देखते हैं ताकि वे आपको फ़ोन कर सकें।'],
        ['किसान AI के सवाल', '90 दिन तक रखे जाते हैं ताकि पुराने जवाब देख सकें; फ़ोन, ईमेल, आधार और PAN नंबर पहले हटा दिए जाते हैं। वेब खोज में सिर्फ़ सवाल जाता है, आपका नाम कभी नहीं। आपके खेत के सवालों के लिए किसान AI आपकी फसलों, भंडार और शिकायतों का छोटा सार भी पढ़ता है, आपका नाम, फ़ोन या ईमेल नहीं।'],
        ['चौपाल की पोस्ट', 'सभी लॉग इन सदस्यों को आपके नाम के साथ दिखती हैं। आधार, PAN, फ़ोन नंबर और ईमेल अपने-आप हटा दिए जाते हैं।'],
        ['गतिविधि लॉग', 'सुरक्षा के लिए लॉग इन और ज़रूरी काम डिवाइस के IP पते के साथ दर्ज होते हैं, और एक साल बाद हटा दिए जाते हैं।'],
        ['भंडार और फसल ट्रैकर', 'फसल रिपोर्ट भेजने तक सिर्फ़ आपके खाते में निजी।'],
      ],
    },
    account: {
      title: 'मेरा खाता हटाएँ', body: 'आपका खाता, भंडार, फसल ट्रैकर का रिकॉर्ड, समस्या रिपोर्ट, किसान AI का इतिहास और इनसे जुड़ी फ़ोटो स्थायी रूप से हट जाएँगी। चौपाल की पोस्ट रहेंगी और "पूर्व सदस्य" दिखेंगी। यह वापस नहीं हो सकता।',
      button: 'मेरा खाता हटाएँ', dialogTitle: 'क्या आप अपना खाता हटाना चाहते हैं?', dialogBody: 'पुष्टि के लिए पासवर्ड लिखें। यह वापस नहीं हो सकता।',
      dialogEmail: 'पक्का करने के लिए अपना ईमेल लिखें। इसे वापस नहीं लाया जा सकता।', email: 'आपका ईमेल', wrongEmail: 'यह इस खाते का ईमेल नहीं है।',
      password: 'पासवर्ड', confirm: 'स्थायी रूप से हटाएँ', cancel: 'रद्द करें', wrong: 'पासवर्ड गलत है।', failed: 'खाता नहीं हटाया जा सका। फिर से कोशिश करें।',
    },
    about: {
      title: 'अमीर किसान के बारे में', ask: 'किसान AI से पूछें', home: 'होम पेज देखें', notGov: 'अमीर किसान एक स्वतंत्र ऐप है। इसे झारखंड सरकार या किसी सरकारी विभाग द्वारा नहीं चलाया जाता। योजनाओं की जानकारी बदलती रहती है: आधिकारिक पोर्टल या प्रखंड कृषि कार्यालय से पुष्टि करें।',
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
          <Typography variant="h6" component="h2">{title}</Typography>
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
  const { mode, setMode } = useAppearance();

  return (
    <Section id="preferences" title={t('prefs.title')} icon={<TuneOutlinedIcon />} subtitle={t('prefs.subtitle')}>
      <Box display="flex" flexDirection="column" gap={3}>
        <Row title={t('prefs.lang')} help={languageOf(lang).checkedBy === 'ai' ? `${t('prefs.langHelp')} ${t('prefs.aiChecked')}` : t('prefs.langHelp')}>
          <ToggleButtonGroup exclusive size="small" sx={{ flexWrap: 'wrap' }} value={lang} aria-label={t('prefs.lang')}
            onChange={(e, v) => { if (v) { setLang(v); setToast(t('prefs.saved')); } }}>
            {LANGUAGES.map((l) => <ToggleButton key={l.code} value={l.code} lang={l.code}>{l.label}</ToggleButton>)}
          </ToggleButtonGroup>
        </Row>
        <Divider />
        <Row title={t('prefs.theme')} help={t('prefs.themeHelp')}>
          <ToggleButtonGroup exclusive size="small" value={mode} aria-label={t('prefs.theme')}
            onChange={(e, v) => { if (v) { setMode(v); setToast(t('prefs.saved')); } }}>
            {['system', 'light', 'dark'].map((m) => <ToggleButton key={m} value={m}>{t(`prefs.themes.${m}`)}</ToggleButton>)}
          </ToggleButtonGroup>
        </Row>
        <Divider />
        <Row title={t('prefs.textSize')} help={t('prefs.textSizeHelp')}>
          <ToggleButtonGroup exclusive size="small" value={prefs.textSize} aria-label={t('prefs.textSize')}
            onChange={(e, v) => { if (v) { setTextSize(v); setPrefs(getPreferences()); setToast(t('prefs.saved')); } }}>
            {Object.keys(TEXT_SIZES).map((k, i) => (
              <ToggleButton key={k} value={k} aria-label={t(`prefs.sizeNames.${k}`)} sx={{ minWidth: 52, fontWeight: 700, fontSize: `${1 + i * 0.15}rem` }}>
                {t(`prefs.sizes.${k}`)}
              </ToggleButton>
            ))}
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
          <TextField select size="small" value={prefs.district || ''} onChange={(e) => update({ district: e.target.value, place: null })}
            sx={{ minWidth: 220 }} inputProps={{ 'aria-label': t('prefs.district') }}>
            <MenuItem value="">{t('prefs.none')}</MenuItem>
            {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{districtName(d.value, lang)}</MenuItem>)}
          </TextField>
        </Row>
        <Box>
          <Button size="small" onClick={() => { setPrefs(resetPreferences()); applyTextSize('normal'); setMode('system'); setToast(t('prefs.wasReset')); }}>{t('prefs.reset')}</Button>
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

function DeleteAccountSection({ onDeleted, hasPassword, t }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const close = () => { if (!busy) { setOpen(false); setPassword(''); setError(''); } };
  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await authApi.deleteAccount(password);
      onDeleted();
    } catch (e) {
      setError(e?.status === 400 ? t(hasPassword ? 'account.wrong' : 'account.wrongEmail') : t('account.failed'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section id="account" title={t('account.title')} icon={<DeleteOutlineIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>{t('account.body')}</Typography>
      <Button variant="outlined" color="error" startIcon={<DeleteOutlineIcon />} onClick={() => setOpen(true)}>{t('account.button')}</Button>
      <Dialog open={open} onClose={close} maxWidth="xs" fullWidth>
        <DialogTitle>{t('account.dialogTitle')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>{t(hasPassword ? 'account.dialogBody' : 'account.dialogEmail')}</Typography>
          <TextField type={hasPassword ? 'password' : 'email'} label={t(hasPassword ? 'account.password' : 'account.email')} fullWidth autoComplete={hasPassword ? 'current-password' : 'off'} value={password}
            onChange={(e) => setPassword(e.target.value)} error={!!error} helperText={error || ' '} />
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={busy}>{t('account.cancel')}</Button>
          <Button color="error" variant="contained" onClick={confirm} disabled={busy || !password}>{t('account.confirm')}</Button>
        </DialogActions>
      </Dialog>
    </Section>
  );
}

function AboutSection({ t }) {
  const navigate = useNavigate();
  return (
    <Section id="about" title={t('about.title')} icon={<InfoOutlinedIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>{t('about.body')}</Typography>
      <Alert severity="info" sx={{ mb: 2 }}>{t('about.notGov')}</Alert>
      <Box display="flex" gap={1} flexWrap="wrap">
        <Button variant="outlined" onClick={() => navigate('/app/assistant')}>{t('about.ask')}</Button>
        <Button onClick={() => navigate('/')}>{t('about.home')}</Button>
      </Box>
    </Section>
  );
}

const Settings = ({ user, tabs = [], onLogout }) => {
  const { t, lang, setLang } = useCopy(COPY);
  const hasPassword = user?.hasPassword !== false; // Google accounts have none
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Box>
      <ScreenHeader title={t('title')} subtitle={t('subtitle')} />
      <Grid container spacing={3}>
        <Grid item xs={12} md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Card sx={{ position: 'sticky', top: 16 }}>
            <List dense disablePadding component="nav" aria-label={t('title')} sx={{ py: 1 }}>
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
          {hasPassword
            ? <PasswordSection email={user?.email} t={t} />
            : <Section id="security" title={t('pw.title')} icon={<LockOutlinedIcon />}><Typography variant="body2">{t('pw.google')}</Typography></Section>}
          <PreferencesSection tabs={tabs} t={t} lang={lang} setLang={setLang} />
          <SessionsSection onLogout={onLogout} t={t} />
          <PrivacySection t={t} />
          <DeleteAccountSection onDeleted={onLogout} hasPassword={hasPassword} t={t} />
          <AboutSection t={t} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
