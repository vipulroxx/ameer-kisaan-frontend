import React, { useState } from 'react';
import {
  Button, TextField, Typography, Box, CircularProgress, Alert, InputAdornment, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useCopy, LANGUAGES } from '../i18n';
import AuthBanner from '../ui/AuthBanner';
import GoogleButton from './GoogleButton';

const COPY = {
  en: {
    title: 'Log in', subtitle: 'Welcome back to Ameer Kisaan.', email: 'Email', password: 'Password', login: 'Log in',
    show: 'Show password', hide: 'Hide password', forgot: 'Forgot password?', noAccount: "Don't have an account?", register: 'Create one',
    forgotTitle: 'Forgot your password?',
    forgotBody: 'Password reset by email is not available yet. Ask your Ameer Kisaan coordinator (admin) to help you, or create a new account with a different email. Once you are logged in you can change your password in Settings.',
  },
  hi: {
    title: 'लॉग इन', subtitle: 'अमीर किसान में फिर से स्वागत है।', email: 'ईमेल', password: 'पासवर्ड', login: 'लॉग इन करें',
    show: 'पासवर्ड दिखाएँ', hide: 'पासवर्ड छिपाएँ', forgot: 'पासवर्ड भूल गए?', noAccount: 'खाता नहीं है?', register: 'नया खाता बनाएँ',
    forgotTitle: 'पासवर्ड भूल गए?',
    forgotBody: 'ईमेल से पासवर्ड रीसेट की सुविधा अभी नहीं है। अपने अमीर किसान समन्वयक (एडमिन) से मदद लें, या दूसरे ईमेल से नया खाता बनाएँ। लॉग इन के बाद सेटिंग्स में पासवर्ड बदल सकते हैं।',
  },
};

const Login = ({ onLogin, error, toggleForm }) => {
  const { t, lang, setLang } = useCopy(COPY);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);

  const change = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    setLoading(true);
    Promise.resolve(onLogin({ email: credentials.email.trim(), password: credentials.password })).finally(() => setLoading(false));
  };

  return (
    <Box display="flex" justifyContent="center" sx={{ py: { xs: 1, sm: 5 } }}>
      <Box sx={{ width: '100%', maxWidth: 440, p: { xs: 2.5, sm: 4 }, borderRadius: 2, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <AuthBanner />
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{t('title')}</Typography>
            <Typography variant="body2" color="text.secondary">{t('subtitle')}</Typography>
          </Box>
          <Button size="small" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}>{LANGUAGES.find((l) => l.code !== lang).label}</Button>
        </Box>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        <GoogleButton />
        <Box component="form" onSubmit={submit} sx={{ mt: 2, display: 'grid', gap: 2 }}>
          <TextField name="email" type="email" label={t('email')} autoComplete="username" fullWidth required value={credentials.email} onChange={change}
            InputProps={{ startAdornment: <InputAdornment position="start"><EmailOutlinedIcon /></InputAdornment> }} />
          <TextField name="password" type={show ? 'text' : 'password'} label={t('password')} autoComplete="current-password" fullWidth required
            value={credentials.password} onChange={change}
            InputProps={{
              startAdornment: <InputAdornment position="start"><LockOutlinedIcon /></InputAdornment>,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow(!show)} aria-label={show ? t('hide') : t('show')} edge="end">{show ? <VisibilityOff /> : <Visibility />}</IconButton>
                </InputAdornment>
              ),
            }} />
          <Button variant="contained" type="submit" size="large" fullWidth disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : t('login')}
          </Button>
        </Box>
        <Box textAlign="center" mt={1.5}>
          <Button size="small" onClick={() => setForgot(true)}>{t('forgot')}</Button>
          <Typography variant="body2" sx={{ mt: 1 }}>{t('noAccount')} <Button onClick={toggleForm}>{t('register')}</Button></Typography>
        </Box>
      </Box>
      <Dialog open={forgot} onClose={() => setForgot(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t('forgotTitle')}</DialogTitle>
        <DialogContent><Typography variant="body2">{t('forgotBody')}</Typography></DialogContent>
        <DialogActions><Button onClick={() => setForgot(false)}>{t('close')}</Button></DialogActions>
      </Dialog>
    </Box>
  );
};

export default Login;
