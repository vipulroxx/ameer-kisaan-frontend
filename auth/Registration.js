import React, { useState } from 'react';
import {
  Button, TextField, Typography, Grid, MenuItem, Autocomplete, Box, Alert, Link, Dialog, DialogTitle, DialogContent,
  DialogActions, InputAdornment, IconButton, List, ListItem, ListItemIcon, ListItemText, Collapse,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { CROP_OPTIONS } from './userDisplay';
import { RULES, formatAadhaar, passwordChecks } from '../utils/validators';
import { useCopy, LANGUAGES } from '../i18n';

export const ID_COPY = {
  en: {
    farmId: 'Farmer ID (AgriStack)', farmIdHelp: '11-digit Farmer ID from the Jharkhand Farmer Registry. Optional — add it later if you do not have one.',
    farmIdHow: 'How do I get a Farmer ID?',
    farmIdSteps: [
      'Go to a Pragya Kendra (CSC) or your block agriculture office, or register yourself on the AgriStack portal for Jharkhand (agristack.gov.in).',
      'Take your Aadhaar card, the mobile number linked to Aadhaar (for OTP) and your land record (khatiyan / rasid).',
      'After verification you get an Enrollment ID, and then the 11-digit Farmer ID. You can add it to your profile any time.',
      'Use it to apply for PM-KISAN, Jharkhand Rajya Fasal Rahat Yojana and Kisan Credit Card without land papers each time.',
    ],
    errors: {
      username: '3–40 letters, numbers, spaces, dots, apostrophes or hyphens.',
      phone: 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.',
      aadhaarFormat: 'Aadhaar has 12 digits and does not start with 0 or 1.',
      aadhaarRepeat: 'Aadhaar cannot have the same digit 4 times in a row.',
      aadhaarCheck: 'This is not a valid Aadhaar number (the last digit does not match). Check for a typo.',
      pan: 'PAN format: 5 letters, 4 digits, 1 letter, e.g. ABCPE1234F (4th letter is P for individuals).',
      farmId: 'Farmer ID has 11 digits.',
    },
  },
  hi: {
    farmId: 'किसान आईडी (एग्रीस्टैक)', farmIdHelp: 'झारखंड फ़ार्मर रजिस्ट्री का 11 अंकों का किसान आईडी। वैकल्पिक — नहीं है तो बाद में जोड़ें।',
    farmIdHow: 'किसान आईडी कैसे बनवाएँ?',
    farmIdSteps: [
      'प्रज्ञा केंद्र (CSC) या प्रखंड कृषि कार्यालय जाएँ, या झारखंड के एग्रीस्टैक पोर्टल (agristack.gov.in) पर ख़ुद पंजीकरण करें।',
      'आधार कार्ड, आधार से जुड़ा मोबाइल नंबर (OTP के लिए) और ज़मीन का रिकॉर्ड (खतियान / रसीद) साथ ले जाएँ।',
      'सत्यापन के बाद पहले नामांकन आईडी, फिर 11 अंकों का किसान आईडी मिलता है। इसे कभी भी प्रोफ़ाइल में जोड़ सकते हैं।',
      'इससे पीएम-किसान, झारखंड राज्य फसल राहत योजना और किसान क्रेडिट कार्ड के लिए बार-बार ज़मीन के कागज़ नहीं देने पड़ते।',
    ],
    errors: {
      username: '3–40 अक्षर, अंक, स्पेस, बिंदु, ऐपॉस्ट्रॉफ़ी या हाइफ़न।',
      phone: '6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें।',
      aadhaarFormat: 'आधार में 12 अंक होते हैं और यह 0 या 1 से शुरू नहीं होता।',
      aadhaarRepeat: 'आधार में एक ही अंक लगातार 4 बार नहीं हो सकता।',
      aadhaarCheck: 'यह सही आधार नंबर नहीं है (आख़िरी अंक मेल नहीं खाता)। टाइपिंग की गलती जाँचें।',
      pan: 'PAN: 5 अक्षर, 4 अंक, 1 अक्षर, जैसे ABCPE1234F (व्यक्ति के लिए चौथा अक्षर P)।',
      farmId: 'किसान आईडी में 11 अंक होते हैं।',
    },
  },
};

const COPY = {
  en: {
    ...ID_COPY.en,
    title: 'Create your account', subtitle: 'Free for farmers and home gardeners in Jharkhand.',
    username: 'Your name', email: 'Email', phone: 'Mobile number', password: 'Password', show: 'Show password', hide: 'Hide password',
    aadhaar: 'Aadhaar number', aadhaarHelp: 'Optional. Stored encrypted and only ever shown masked (XXXX-XXXX-1234).',
    pan: 'PAN', panHelp: 'Optional. Stored encrypted and only ever shown masked.',
    optionalIds: 'Add Aadhaar / PAN (optional)', crops: 'Crops you grow', cropsHelp: 'Choose from the list or type your own',
    userType: 'I am a', farmer: 'Farmer', gardener: 'Home gardener', create: 'Create account', creating: 'Creating account…',
    have: 'Already have an account?', login: 'Log in', fix: 'Please fix the highlighted fields.',
    checks: { length: '10 or more characters', lettersNumbers: 'Letters and numbers', notEmail: 'Does not contain your email name' },
  },
  hi: {
    ...ID_COPY.hi,
    title: 'अपना खाता बनाएँ', subtitle: 'झारखंड के किसानों और घर में बागवानी करने वालों के लिए निःशुल्क।',
    username: 'आपका नाम', email: 'ईमेल', phone: 'मोबाइल नंबर', password: 'पासवर्ड', show: 'पासवर्ड दिखाएँ', hide: 'पासवर्ड छिपाएँ',
    aadhaar: 'आधार नंबर', aadhaarHelp: 'वैकल्पिक। एन्क्रिप्ट करके रखा जाता है और हमेशा छिपा दिखता है (XXXX-XXXX-1234)।',
    pan: 'PAN', panHelp: 'वैकल्पिक। एन्क्रिप्ट करके रखा जाता है और हमेशा छिपा दिखता है।',
    optionalIds: 'आधार / PAN जोड़ें (वैकल्पिक)', crops: 'आप कौन सी फसलें उगाते हैं', cropsHelp: 'सूची से चुनें या ख़ुद लिखें',
    userType: 'मैं हूँ', farmer: 'किसान', gardener: 'घर का बागवान', create: 'खाता बनाएँ', creating: 'खाता बन रहा है…',
    have: 'पहले से खाता है?', login: 'लॉग इन करें', fix: 'कृपया लाल निशान वाले खाने ठीक करें।',
    checks: { length: '10 या ज़्यादा अक्षर', lettersNumbers: 'अक्षर और अंक दोनों', notEmail: 'ईमेल का नाम शामिल न हो' },
  },
};

export function FarmerIdHelp({ open, onClose, t }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('farmIdHow')}</DialogTitle>
      <DialogContent dividers>
        <List dense>
          {t('farmIdSteps').map((s, i) => (
            <ListItem key={i} alignItems="flex-start" disableGutters>
              <ListItemIcon sx={{ minWidth: 32 }}><Typography sx={{ fontWeight: 700, color: 'primary.main' }}>{i + 1}.</Typography></ListItemIcon>
              <ListItemText primary={s} />
            </ListItem>
          ))}
        </List>
        <Link href="https://agristack.gov.in" target="_blank" rel="noopener noreferrer">agristack.gov.in</Link>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>{t('close')}</Button></DialogActions>
    </Dialog>
  );
}

const Registration = ({ onRegister, error, toggleForm }) => {
  const { t, lang, setLang } = useCopy(COPY);
  const [u, setU] = useState({
    username: '', email: '', phoneNumber: '', password: '', aadharId: '', panCardNumber: '', farmId: '', preferredCrops: [], userType: 'Farmer',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [showIds, setShowIds] = useState(false);
  const [help, setHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const normalise = (name, value) => {
    if (name === 'aadharId') return formatAadhaar(value);
    if (name === 'panCardNumber') return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    if (name === 'farmId') return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    if (name === 'phoneNumber') return value.replace(/[^\d+ -]/g, '').slice(0, 16);
    return value;
  };
  const check = (name, value) => (RULES[name] ? RULES[name](value) : '');
  const change = (e) => {
    const { name } = e.target;
    const value = normalise(name, e.target.value);
    setU((x) => ({ ...x, [name]: value }));
    if (touched[name]) setErrors((x) => ({ ...x, [name]: check(name, value) }));
  };
  const blur = (e) => {
    const { name } = e.target;
    setTouched((x) => ({ ...x, [name]: true }));
    setErrors((x) => ({ ...x, [name]: check(name, u[name]) }));
  };

  const pw = passwordChecks(u.password, u.email);
  const pwOk = Object.values(pw).every(Boolean);

  const submit = (e) => {
    e.preventDefault();
    const all = {};
    ['username', 'phoneNumber', 'aadharId', 'panCardNumber', 'farmId'].forEach((f) => { const k = check(f, u[f]); if (k) all[f] = k; });
    setErrors(all);
    setTouched({ username: true, phoneNumber: true, aadharId: true, panCardNumber: true, farmId: true, password: true });
    if (Object.keys(all).length || !pwOk || !u.email) {
      setFormError(t('fix'));
      if (all.aadharId || all.panCardNumber) setShowIds(true);
      return;
    }
    setFormError('');
    const payload = { ...u, username: u.username.trim(), email: u.email.trim(), phoneNumber: u.phoneNumber.trim() };
    ['aadharId', 'panCardNumber', 'farmId'].forEach((f) => { if (!payload[f]) payload[f] = null; });
    setSubmitting(true);
    Promise.resolve(onRegister(payload)).finally(() => setSubmitting(false));
  };

  const helper = (name, fallback = ' ') => (errors[name] ? t(`errors.${errors[name]}`) : fallback);

  return (
    <Box display="flex" justifyContent="center" sx={{ py: { xs: 1, sm: 4 } }}>
      <Box sx={{ width: '100%', maxWidth: 560, p: { xs: 2.5, sm: 4 }, borderRadius: 3, bgcolor: '#fff', border: '1px solid', borderColor: 'divider' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{t('title')}</Typography>
            <Typography variant="body2" color="text.secondary">{t('subtitle')}</Typography>
          </Box>
          <Button size="small" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}>{LANGUAGES.find((l) => l.code !== lang).label}</Button>
        </Box>
        {(error || formError) && <Alert severity="error" sx={{ mt: 2 }}>{error || formError}</Alert>}
        <Box component="form" onSubmit={submit} noValidate sx={{ mt: 2 }}>
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <TextField name="username" label={t('username')} fullWidth required value={u.username} onChange={change} onBlur={blur}
                autoComplete="name" error={!!errors.username} helperText={helper('username')} inputProps={{ maxLength: 40 }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField name="email" type="email" label={t('email')} fullWidth required value={u.email} onChange={change} autoComplete="email" helperText=" " />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField name="phoneNumber" type="tel" label={t('phone')} fullWidth required value={u.phoneNumber} onChange={change} onBlur={blur}
                autoComplete="tel" inputProps={{ inputMode: 'tel' }} error={!!errors.phoneNumber} helperText={helper('phoneNumber')} />
            </Grid>
            <Grid item xs={12}>
              <TextField name="password" type={showPw ? 'text' : 'password'} label={t('password')} fullWidth required value={u.password} onChange={change}
                onBlur={blur} autoComplete="new-password" error={touched.password && !pwOk}
                InputProps={{ endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPw(!showPw)} aria-label={showPw ? t('hide') : t('show')} edge="end">{showPw ? <VisibilityOff /> : <Visibility />}</IconButton>
                  </InputAdornment>
                ) }} />
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 0.75 }}>
                {Object.entries(pw).map(([k, ok]) => (
                  <Box key={k} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: ok ? 'success.main' : 'text.secondary', fontSize: '0.8rem' }}>
                    {ok ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : <RadioButtonUncheckedIcon sx={{ fontSize: 16 }} />}{t(`checks.${k}`)}
                  </Box>
                ))}
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField name="farmId" label={`${t('farmId')} (${t('optional')})`} fullWidth value={u.farmId} onChange={change} onBlur={blur}
                inputProps={{ inputMode: 'numeric' }} error={!!errors.farmId} helperText={helper('farmId', t('farmIdHelp'))}
                InputProps={{ endAdornment: (
                  <InputAdornment position="end"><IconButton onClick={() => setHelp(true)} aria-label={t('farmIdHow')} edge="end"><HelpOutlineIcon /></IconButton></InputAdornment>
                ) }} />
              <Link component="button" type="button" variant="body2" onClick={() => setHelp(true)}>{t('farmIdHow')}</Link>
            </Grid>
            <Grid item xs={12}>
              <Button size="small" onClick={() => setShowIds(!showIds)}>{t('optionalIds')}</Button>
              <Collapse in={showIds}>
                <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField name="aadharId" label={t('aadhaar')} fullWidth value={u.aadharId} onChange={change} onBlur={blur}
                      inputProps={{ inputMode: 'numeric' }} placeholder="XXXX-XXXX-XXXX" error={!!errors.aadharId} helperText={helper('aadharId', t('aadhaarHelp'))} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField name="panCardNumber" label={t('pan')} fullWidth value={u.panCardNumber} onChange={change} onBlur={blur}
                      placeholder="ABCPE1234F" error={!!errors.panCardNumber} helperText={helper('panCardNumber', t('panHelp'))} />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>
            <Grid item xs={12}>
              <Autocomplete multiple freeSolo options={CROP_OPTIONS} value={u.preferredCrops}
                onChange={(e, v) => setU({ ...u, preferredCrops: v.map((c) => c.trim()).filter(Boolean).slice(0, 30) })}
                renderInput={(params) => <TextField {...params} label={t('crops')} helperText={t('cropsHelp')} />} />
            </Grid>
            <Grid item xs={12}>
              <TextField select name="userType" label={t('userType')} value={u.userType} onChange={change} fullWidth>
                <MenuItem value="Farmer">{t('farmer')}</MenuItem>
                <MenuItem value="Home Gardener">{t('gardener')}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" type="submit" fullWidth size="large" disabled={submitting}>{submitting ? t('creating') : t('create')}</Button>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" align="center">{t('have')} <Button onClick={toggleForm}>{t('login')}</Button></Typography>
            </Grid>
          </Grid>
        </Box>
      </Box>
      <FarmerIdHelp open={help} onClose={() => setHelp(false)} t={t} />
    </Box>
  );
};

export default Registration;
