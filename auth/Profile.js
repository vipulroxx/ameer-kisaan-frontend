import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Avatar, Chip, Button, TextField, Autocomplete, Alert,
  Skeleton, Divider, Snackbar, CardActionArea, LinearProgress,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import AgricultureOutlinedIcon from '@mui/icons-material/AgricultureOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { authApi, inventoryApi, reportsApi, assistantApi } from '../services/api';
import { CROP_OPTIONS, initials, memberSince } from './userDisplay';

// Same rules the API enforces (app/schemas.py ProfileUpdate), so mistakes show
// next to the field instead of as a server error after Save.
const RULES = {
  username: [/^[\w .'-]{3,40}$/, '3–40 letters, numbers, spaces, dots, apostrophes or hyphens.'],
  phoneNumber: [/^(\+91[- ]?)?[6-9]\d{9}$/, 'A 10-digit Indian mobile number, optionally starting +91.'],
  farmId: [/^[A-Z]{0,4}\d{6,12}$/, 'Up to 4 capital letters then 6–12 digits, e.g. JH12345678.'],
};

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

function SectionCard({ title, icon, children, action }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2} gap={1}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
            <Typography variant="h6">{title}</Typography>
          </Box>
          {action}
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}

function Field({ icon, label, value, empty = 'Not added yet' }) {
  return (
    <Box display="flex" gap={1.5} alignItems="flex-start" py={1}>
      <Box sx={{ color: 'text.secondary', mt: 0.3, display: 'flex' }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="body1" sx={{ wordBreak: 'break-word', color: value ? 'text.primary' : 'text.disabled' }}>
          {value || empty}
        </Typography>
      </Box>
    </Box>
  );
}

function StatCard({ icon, label, value, detail, loading, onClick }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea onClick={onClick} sx={{ height: '100%' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} color="primary.main" mb={1}>
            {icon}
            <Typography variant="subtitle2" color="text.secondary">{label}</Typography>
          </Box>
          {loading ? <Skeleton width={60} height={40} /> : <Typography variant="h4">{value}</Typography>}
          <Typography variant="body2" color="text.secondary">{loading ? <Skeleton width="80%" /> : detail}</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

// Summary of the user's own data, each tile linking to its screen.
function useActivity() {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let live = true;
    Promise.allSettled([inventoryApi.list(), reportsApi.mine(), assistantApi.history()]).then(([inv, rep, ai]) => {
      if (!live) return;
      setState({
        loading: false,
        inventory: inv.status === 'fulfilled' ? inv.value : null,
        reports: rep.status === 'fulfilled' ? rep.value : null,
        questions: ai.status === 'fulfilled' ? ai.value.items : null,
      });
    });
    return () => { live = false; };
  }, []);
  return state;
}

const Profile = ({ userDetails }) => {
  const navigate = useNavigate();
  const user = userDetails || {};
  const activity = useActivity();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);

  const startEdit = () => {
    setForm({
      username: user.username || '',
      phoneNumber: user.phoneNumber || '',
      farmId: user.farmId || '',
      preferredCrops: user.preferredCrops || [],
    });
    setErrors({});
    setSaveError('');
    setEditing(true);
  };

  const set = (key) => (e) => {
    const value = key === 'farmId' ? e.target.value.toUpperCase().trim() : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const save = async (e) => {
    e.preventDefault();
    const found = {};
    Object.entries(RULES).forEach(([key, [re, msg]]) => {
      const v = (form[key] || '').trim();
      if (key === 'farmId' && !v) return; // optional
      if (!re.test(v)) found[key] = msg;
    });
    if (Object.keys(found).length) { setErrors(found); return; }

    // Send only what changed. (The API cannot clear a farm ID once set.)
    const changes = {};
    if (form.username.trim() !== user.username) changes.username = form.username.trim();
    if (form.phoneNumber.trim() !== user.phoneNumber) changes.phoneNumber = form.phoneNumber.trim();
    if (form.farmId && form.farmId !== user.farmId) changes.farmId = form.farmId;
    if (JSON.stringify(form.preferredCrops) !== JSON.stringify(user.preferredCrops || [])) changes.preferredCrops = form.preferredCrops;
    if (!Object.keys(changes).length) { setEditing(false); return; }

    setSaving(true);
    setSaveError('');
    try {
      await authApi.updateMe(changes);
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // What's still missing from a useful profile, worded as next steps.
  const todo = useMemo(() => [
    !user.farmId && 'add your registered farm ID',
    !(user.preferredCrops || []).length && 'pick the crops you grow so advice can focus on them',
  ].filter(Boolean), [user.farmId, user.preferredCrops]);
  // Name, email and mobile are always present (required at sign-up); farm ID and crops are the rest.
  const completeness = Math.round(((5 - todo.length) / 5) * 100);

  const { inventory, reports, questions } = activity;
  const stockValue = inventory ? inventory.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0) : 0;
  const openReports = reports ? reports.filter((r) => r.status === 'open' || r.status === 'in_review').length : 0;
  const since = memberSince(user.createdAt);

  return (
    <Box component="form" onSubmit={save} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Card sx={{ overflow: 'hidden' }}>
        <Box sx={{ height: { xs: 72, sm: 96 }, background: 'linear-gradient(120deg, #1f4d2b 0%, #2e6b3c 60%, #e3a51f 140%)' }} />
        <CardContent sx={{ pt: 0 }}>
          <Avatar sx={{
              mt: { xs: -5, sm: -6 },
              width: { xs: 80, sm: 96 }, height: { xs: 80, sm: 96 }, fontSize: { xs: 30, sm: 36 }, fontWeight: 800,
              bgcolor: 'secondary.main', color: 'secondary.contrastText', border: '4px solid #fff',
            }}>
            {initials(user.username)}
          </Avatar>
          <Box display="flex" flexWrap="wrap" alignItems="center" gap={2} mt={1.5}>
            <Box sx={{ flexGrow: 1, minWidth: 200 }}>
              <Typography variant="h5" sx={{ wordBreak: 'break-word' }}>{user.username}</Typography>
              <Box display="flex" gap={0.75} flexWrap="wrap" mt={0.5} alignItems="center">
                <Chip size="small" color="primary" label={user.userType || 'Farmer'} />
                {user.role === 'admin' && <Chip size="small" color="secondary" label="Admin" />}
                {since && <Typography variant="body2" color="text.secondary">Member since {since}</Typography>}
              </Box>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
              {editing ? (
                <>
                  <Button key="cancel" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
                  <Button key="save" type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
                </>
              ) : (
                <>
                  <Button key="settings" variant="outlined" startIcon={<SettingsOutlinedIcon />} onClick={() => navigate('/app/settings')}>Settings</Button>
                  <Button key="edit" variant="contained" startIcon={<EditOutlinedIcon />} onClick={startEdit}>Edit profile</Button>
                </>
              )}
            </Box>
          </Box>

          {!editing && todo.length > 0 && (
            <Box mt={3}>
              <Box display="flex" justifyContent="space-between" mb={0.5}>
                <Typography variant="body2" fontWeight={600}>Profile {completeness}% complete</Typography>
              </Box>
              <LinearProgress variant="determinate" value={completeness} sx={{ height: 8, borderRadius: 4, mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                To finish it, {todo.join(' and ')}.{' '}
                <Button key="doit" size="small" onClick={startEdit} sx={{ minHeight: 0, p: 0, px: 1 }}>Do it now</Button>
              </Typography>
            </Box>
          )}
          {saveError && <Alert severity="error" sx={{ mt: 2 }}>{saveError}</Alert>}
        </CardContent>
      </Card>

      {/* Activity */}
      <Box>
        <Typography variant="h6" mb={1.5}>Your activity</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<Inventory2OutlinedIcon />} label="Inventory" loading={activity.loading}
              value={inventory ? inventory.length : '—'}
              detail={inventory ? (inventory.length ? `Stock worth about ${rupees(stockValue)}` : 'No produce listed yet') : 'Could not load'}
              onClick={() => navigate('/app/inventory')}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<ReportProblemOutlinedIcon />} label="Issue reports" loading={activity.loading}
              value={reports ? reports.length : '—'}
              detail={reports ? (reports.length ? `${openReports} awaiting an officer` : 'No crop issues reported') : 'Could not load'}
              onClick={() => navigate('/app/issues')}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<SmartToyOutlinedIcon />} label="Kisaan AI questions" loading={activity.loading}
              value={questions ? (questions.length >= 20 ? '20+' : questions.length) : '—'}
              detail={questions ? (questions.length ? 'Kept for 90 days' : 'Ask about crops, pests or schemes') : 'Could not load'}
              onClick={() => navigate('/app/assistant')}
            />
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3}>
        {/* Personal */}
        <Grid item xs={12} md={6}>
          <SectionCard title="Personal details" icon={<BadgeOutlinedIcon />}>
            {editing ? (
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField label="Name" value={form.username} onChange={set('username')} required fullWidth
                  error={!!errors.username} helperText={errors.username || 'Shown on your forum posts.'} inputProps={{ maxLength: 40 }} />
                <TextField label="Mobile number" value={form.phoneNumber} onChange={set('phoneNumber')} required fullWidth
                  type="tel" error={!!errors.phoneNumber} helperText={errors.phoneNumber || 'Agriculture officers call this number about your reports.'} />
                <TextField label="Email" value={user.email || ''} disabled fullWidth helperText="Your sign-in email can't be changed." />
              </Box>
            ) : (
              <>
                <Field icon={<BadgeOutlinedIcon fontSize="small" />} label="Name" value={user.username} />
                <Divider />
                <Field icon={<EmailOutlinedIcon fontSize="small" />} label="Email (used to sign in)" value={user.email} />
                <Divider />
                <Field icon={<PhoneOutlinedIcon fontSize="small" />} label="Mobile number" value={user.phoneNumber} />
              </>
            )}
          </SectionCard>
        </Grid>

        {/* Farm */}
        <Grid item xs={12} md={6}>
          <SectionCard title="Farm details" icon={<AgricultureOutlinedIcon />}>
            {editing ? (
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField label="Registered farm ID" value={form.farmId} onChange={set('farmId')} fullWidth
                  error={!!errors.farmId} helperText={errors.farmId || 'From your land record or farmer registry, e.g. JH12345678.'} />
                <Autocomplete
                  multiple freeSolo options={CROP_OPTIONS} value={form.preferredCrops}
                  onChange={(e, v) => setForm((f) => ({ ...f, preferredCrops: v.map((c) => c.trim()).filter(Boolean).slice(0, 30) }))}
                  renderInput={(params) => (
                    <TextField {...params} label="Crops you grow" helperText="Pick from the list or type your own and press Enter (up to 30)." />
                  )}
                />
              </Box>
            ) : (
              <>
                <Field icon={<AgricultureOutlinedIcon fontSize="small" />} label="Registered farm ID" value={user.farmId} />
                <Divider />
                <Box display="flex" gap={1.5} py={1}>
                  <Box sx={{ color: 'text.secondary', mt: 0.3, display: 'flex' }}><SpaOutlinedIcon fontSize="small" /></Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Crops you grow</Typography>
                    {(user.preferredCrops || []).length ? (
                      <Box display="flex" gap={0.75} flexWrap="wrap" mt={0.5}>
                        {user.preferredCrops.map((c) => <Chip key={c} label={c} size="small" variant="outlined" color="primary" />)}
                      </Box>
                    ) : (
                      <Typography color="text.disabled">None chosen yet</Typography>
                    )}
                  </Box>
                </Box>
              </>
            )}
          </SectionCard>
        </Grid>

        {/* Identity */}
        <Grid item xs={12}>
          <SectionCard title="Identity documents" icon={<LockOutlinedIcon />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Field icon={<LockOutlinedIcon fontSize="small" />} label="Aadhaar number" value={user.aadharId} empty="Not provided" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Field icon={<LockOutlinedIcon fontSize="small" />} label="PAN card" value={user.panCardNumber} empty="Not provided" />
              </Grid>
            </Grid>
            <Alert severity="info" icon={<LockOutlinedIcon fontSize="inherit" />} sx={{ mt: 1 }}>
              These are stored encrypted and only ever shown masked, even to you. They are set at registration and
              can't be changed in the app.
            </Alert>
          </SectionCard>
        </Grid>
      </Grid>

      <Snackbar open={saved} autoHideDuration={3000} onClose={() => setSaved(false)}
        message="Profile saved" anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ mb: 8 }} />
    </Box>
  );
};

export default Profile;
