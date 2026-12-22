import React, { useEffect, useState } from 'react';
import { Alert, Button, Divider } from '@mui/material';
import { FcGoogle } from 'react-icons/fc';
import { useLocation } from 'react-router-dom';
import { authApi } from '../services/api';
import { useCopy } from '../i18n';

const COPY = {
  en: { google: 'Continue with Google', or: 'or', failed: 'Google sign-in did not work. Please try again.' },
  hi: { google: 'Google से आगे बढ़ें', or: 'या', failed: 'Google से लॉग इन नहीं हो सका। फिर कोशिश करें।' },
};

// Shown only when the server has Google sign-in switched on.
export default function GoogleButton() {
  const { t } = useCopy(COPY);
  const { search, state } = useLocation();
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    authApi.providers().then((p) => { if (live) setOn(!!p?.google); }).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!on) return null;
  return (
    <>
      {new URLSearchParams(search).get('google') === 'failed' && <Alert severity="error" sx={{ mt: 2 }}>{t('failed')}</Alert>}
      <Button component="a" href={authApi.googleUrl(state?.from)} variant="outlined" size="large" fullWidth startIcon={<FcGoogle aria-hidden />} sx={{ mt: 2 }}>
        {t('google')}
      </Button>
      <Divider sx={{ mt: 2, color: 'text.secondary' }}>{t('or')}</Divider>
    </>
  );
}
