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

const SECTIONS = [
  { id: 'security', label: 'Password', icon: <LockOutlinedIcon fontSize="small" /> },
  { id: 'preferences', label: 'Preferences', icon: <TuneOutlinedIcon fontSize="small" /> },
  { id: 'sessions', label: 'Sign-in & devices', icon: <DevicesOutlinedIcon fontSize="small" /> },
  { id: 'privacy', label: 'Privacy & your data', icon: <ShieldOutlinedIcon fontSize="small" /> },
  { id: 'about', label: 'About', icon: <InfoOutlinedIcon fontSize="small" /> },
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

// Mirrors app/core/security.py validate_password_strength.
function passwordChecks(pw, confirm, email) {
  const emailName = (email || '').split('@')[0].toLowerCase();
  return [
    ['At least 10 characters', pw.length >= 10],
    ['Has letters and numbers', /[A-Za-z]/.test(pw) && /\d/.test(pw)],
    ['Does not contain your email name', !!pw && !(emailName && pw.toLowerCase().includes(emailName))],
    ['Both new passwords match', !!pw && pw === confirm],
  ];
}

function PasswordField({ label, value, onChange, autoComplete, show, onToggle }) {
  return (
    <TextField
      label={label} type={show ? 'text' : 'password'} autoComplete={autoComplete} fullWidth margin="dense"
      value={value} onChange={(e) => onChange(e.target.value)} required inputProps={{ maxLength: 128 }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={onToggle} edge="end" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

function PasswordSection({ email }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const checks = passwordChecks(next, confirm, email);
  const ready = current && checks.every(([, ok]) => ok);

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setStatus(null);
    try {
      await authApi.changePassword(current, next);
      setStatus({ type: 'success', text: 'Password changed. Every other device has been signed out.' });
      setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="security" title="Change password" icon={<LockOutlinedIcon />}
      subtitle="Use a password you don't use on any other site. Changing it signs you out everywhere except here.">
      <Grid container spacing={3} component="form" onSubmit={submit}>
        <Grid item xs={12} md={7}>
          {status && <Alert severity={status.type} sx={{ mb: 1 }}>{status.text}</Alert>}
          <PasswordField label="Current password" value={current} onChange={setCurrent} autoComplete="current-password"
            show={show} onToggle={() => setShow((s) => !s)} />
          <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password"
            show={show} onToggle={() => setShow((s) => !s)} />
          <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password"
            show={show} onToggle={() => setShow((s) => !s)} />
          <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={busy || !ready}>
            {busy ? 'Saving…' : 'Change password'}
          </Button>
        </Grid>
        <Grid item xs={12} md={5}>
          <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" mb={1}>Your new password</Typography>
            {checks.map(([text, ok]) => (
              <Box key={text} display="flex" alignItems="center" gap={1} py={0.4}>
                {ok ? <CheckCircleIcon fontSize="small" color="success" /> : <RadioButtonUncheckedIcon fontSize="small" color="disabled" />}
                <Typography variant="body2" color={ok ? 'text.primary' : 'text.secondary'}>{text}</Typography>
              </Box>
            ))}
            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
              Very common passwords such as “password123” are also refused.
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Section>
  );
}

function PreferencesSection({ tabs }) {
  const [prefs, setPrefs] = useState(getPreferences);
  const [toast, setToast] = useState('');
  const update = (changes) => { setPrefs(savePreferences(changes)); setToast('Preference saved on this device'); };

  return (
    <Section id="preferences" title="Preferences" icon={<TuneOutlinedIcon />}
      subtitle="Saved on this device only, so a shared phone can be set up differently for each person.">
      <Box display="flex" flexDirection="column" gap={3}>
        <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2}>
          <Box sx={{ flex: '1 1 260px' }}>
            <Typography fontWeight={600}>Start screen</Typography>
            <Typography variant="body2" color="text.secondary">The screen you land on after signing in.</Typography>
          </Box>
          <TextField select size="small" value={tabs.some((t) => t.key === prefs.startTab) ? prefs.startTab : 'weather'}
            onChange={(e) => update({ startTab: e.target.value })} sx={{ minWidth: 220 }} inputProps={{ 'aria-label': 'Start screen' }}>
            {tabs.map((t) => <MenuItem key={t.key} value={t.key}>{t.label}</MenuItem>)}
          </TextField>
        </Box>
        <Divider />
        <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2}>
          <Box sx={{ flex: '1 1 260px' }}>
            <Typography fontWeight={600}>Kisaan AI answer language</Typography>
            <Typography variant="body2" color="text.secondary">You can still switch for a single question inside Kisaan AI.</Typography>
          </Box>
          <ToggleButtonGroup exclusive size="small" value={prefs.assistantLanguage}
            onChange={(e, v) => v && update({ assistantLanguage: v })} aria-label="Kisaan AI answer language">
            <ToggleButton value="en">English</ToggleButton>
            <ToggleButton value="hi">हिन्दी</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Box>
          <Button size="small" onClick={() => { setPrefs(resetPreferences()); setToast('Preferences reset'); }}>
            Reset to defaults
          </Button>
        </Box>
      </Box>
      <Snackbar open={!!toast} autoHideDuration={2500} onClose={() => setToast('')} message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ mb: 8 }} />
    </Section>
  );
}

function SessionsSection({ onLogout }) {
  return (
    <Section id="sessions" title="Sign-in & devices" icon={<DevicesOutlinedIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>
        You stay signed in on this device until you sign out, or for 7 days after you last used it. If you used a shared
        or borrowed phone, sign out when you finish. To sign out a device you no longer have, change your
        password above: that signs out every other device at once.
      </Typography>
      <Button variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={onLogout}>Sign out of this device</Button>
    </Section>
  );
}

const PRIVACY = [
  ['Aadhaar and PAN', 'Encrypted when stored and only ever shown masked.'],
  ['Issue reports', 'Your report, photos, name and mobile number are seen by agriculture officers so they can call you back.'],
  ['Kisaan AI questions', 'Kept for 90 days so you can see past answers, with phone numbers, emails, Aadhaar and PAN numbers removed from your questions first.'],
  ['Forum posts', 'Visible to every signed-in member under your name.'],
  ['Inventory', 'Private to your account.'],
];

function PrivacySection() {
  return (
    <Section id="privacy" title="Privacy & your data" icon={<ShieldOutlinedIcon />} subtitle="What Ameer Kisaan keeps and who can see it.">
      {PRIVACY.map(([title, text], i) => (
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

function AboutSection() {
  const navigate = useNavigate();
  return (
    <Section id="about" title="About Ameer Kisaan" icon={<InfoOutlinedIcon />}>
      <Typography variant="body2" color="text.secondary" paragraph>
        Free tools for farmers in Jharkhand: weather and crop advice, issue reporting to agriculture officers,
        government schemes, inventory and a community forum. Kisaan AI answers only from the app's own crop,
        pest, weather and scheme guides; always confirm chemical use with your local agriculture officer.
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <Button variant="outlined" onClick={() => navigate('/app/assistant')}>Ask Kisaan AI</Button>
        <Button onClick={() => navigate('/')}>Visit the home page</Button>
      </Box>
    </Section>
  );
}

const Settings = ({ user, tabs = [], onLogout }) => {
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Box>
      <Typography variant="h5">Settings</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>Manage your password, preferences and data.</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Card sx={{ position: 'sticky', top: 16 }}>
            <List dense disablePadding sx={{ py: 1 }}>
              {SECTIONS.map((s) => (
                <ListItemButton key={s.id} onClick={() => jump(s.id)}>
                  <ListItemIcon sx={{ minWidth: 36 }}>{s.icon}</ListItemIcon>
                  <ListItemText primary={s.label} />
                </ListItemButton>
              ))}
            </List>
          </Card>
        </Grid>
        <Grid item xs={12} md={9} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <PasswordSection email={user?.email} />
          <PreferencesSection tabs={tabs} />
          <SessionsSection onLogout={onLogout} />
          <PrivacySection />
          <AboutSection />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
