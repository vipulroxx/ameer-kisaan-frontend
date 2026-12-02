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
import { CROP_OPTIONS, initials } from './userDisplay';
import { RULES } from '../utils/validators';
import { useCopy } from '../i18n';
import { ID_COPY, FarmerIdHelp } from './Registration';

const COPY = {
  en: {
    ...ID_COPY.en,
    farmer: 'Farmer', gardener: 'Home gardener', admin: 'Admin', since: 'Member since {d}', saving: 'Saving…', saveChanges: 'Save changes',
    settings: 'Settings', editProfile: 'Edit profile', complete: 'Profile {n}% complete', finish: 'To finish it, {list}.', doIt: 'Do it now', and: ' and ',
    todoFarmId: 'add your Farmer ID', todoCrops: 'pick the crops you grow so advice can focus on them',
    activity: 'Your activity', inventory: 'Inventory', stock: 'Stock worth about {v}', noStock: 'Nothing in stock yet', failed: 'Could not load',
    reports: 'Issue reports', awaiting: '{n} awaiting an officer', noReports: 'No crop issues reported',
    questions: 'Kisaan AI questions', kept: 'Kept for 90 days', askAbout: 'Ask about crops, pests or schemes',
    personal: 'Personal details', name: 'Name', nameHelp: 'Shown on your forum posts.', phone: 'Mobile number', phoneHelp: 'Agriculture officers call this number about your reports.',
    email: 'Email', emailFixed: "Your sign-in email can't be changed.", emailLabel: 'Email (used to sign in)',
    farm: 'Farm details', crops: 'Crops you grow', cropsHelp: 'Pick from the list or type your own and press Enter (up to 30).', noCrops: 'None chosen yet',
    notAdded: 'Not added yet', notProvided: 'Not provided', identity: 'Identity documents', aadhaar: 'Aadhaar number', pan: 'PAN card',
    idNote: "These are stored encrypted and only ever shown masked, even to you. They are set at registration and can't be changed in the app.",
    saved: 'Profile saved',
  },
  hi: {
    ...ID_COPY.hi,
    farmer: 'किसान', gardener: 'घर का बागवान', admin: 'एडमिन', since: '{d} से सदस्य', saving: 'सहेजा जा रहा है…', saveChanges: 'बदलाव सहेजें',
    settings: 'सेटिंग्स', editProfile: 'प्रोफ़ाइल बदलें', complete: 'प्रोफ़ाइल {n}% पूरी', finish: 'पूरा करने के लिए {list}।', doIt: 'अभी करें', and: ' और ',
    todoFarmId: 'अपना किसान आईडी जोड़ें', todoCrops: 'अपनी फसलें चुनें ताकि सलाह उन्हीं पर हो',
    activity: 'आपकी गतिविधि', inventory: 'भंडार', stock: 'लगभग {v} का भंडार', noStock: 'भंडार में अभी कुछ नहीं', failed: 'लोड नहीं हो सका',
    reports: 'समस्या रिपोर्ट', awaiting: '{n} अधिकारी के इंतज़ार में', noReports: 'कोई फसल समस्या दर्ज नहीं',
    questions: 'किसान AI से सवाल', kept: '90 दिन तक रखे जाते हैं', askAbout: 'फसल, कीट या योजनाओं के बारे में पूछें',
    personal: 'निजी जानकारी', name: 'नाम', nameHelp: 'चौपाल की पोस्ट पर दिखता है।', phone: 'मोबाइल नंबर', phoneHelp: 'कृषि अधिकारी आपकी रिपोर्ट के बारे में इसी नंबर पर फ़ोन करेंगे।',
    email: 'ईमेल', emailFixed: 'लॉग इन वाला ईमेल बदला नहीं जा सकता।', emailLabel: 'ईमेल (लॉग इन के लिए)',
    farm: 'खेत की जानकारी', crops: 'आपकी फसलें', cropsHelp: 'सूची से चुनें या लिखकर Enter दबाएँ (30 तक)।', noCrops: 'अभी कोई नहीं चुनी',
    notAdded: 'अभी नहीं जोड़ा', notProvided: 'नहीं दिया', identity: 'पहचान दस्तावेज़', aadhaar: 'आधार नंबर', pan: 'PAN कार्ड',
    idNote: 'ये एन्क्रिप्ट करके रखे जाते हैं और आपको भी हमेशा छिपे हुए दिखते हैं। ये पंजीकरण के समय भरे जाते हैं और ऐप में बदले नहीं जा सकते।',
    saved: 'प्रोफ़ाइल सहेजी गई',
  },
};

const locale = (lang) => (lang === 'hi' ? 'hi-IN' : 'en-IN');
const rupees = (n, lang) => `₹${Math.round(n).toLocaleString(locale(lang))}`;
const sinceDate = (createdAt, lang) => {
  const d = createdAt ? new Date(createdAt) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(locale(lang), { month: 'long', year: 'numeric' }) : null;
};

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

function Field({ icon, label, value, empty }) {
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
  const { t, lang } = useCopy(COPY);
  const [help, setHelp] = useState(false);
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
    const value = key === 'farmId' ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const save = async (e) => {
    e.preventDefault();
    const found = {};
    ['username', 'phoneNumber', 'farmId'].forEach((key) => {
      const err = RULES[key]((form[key] || '').trim());
      if (err) found[key] = t(`errors.${err}`);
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
    !user.farmId && t('todoFarmId'),
    !(user.preferredCrops || []).length && t('todoCrops'),
  ].filter(Boolean), [user.farmId, user.preferredCrops, t]);
  // Name, email and mobile are always present (required at sign-up); farm ID and crops are the rest.
  const completeness = Math.round(((5 - todo.length) / 5) * 100);

  const { inventory, reports, questions } = activity;
  const stockValue = inventory ? inventory.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0) : 0;
  const openReports = reports ? reports.filter((r) => r.status === 'open' || r.status === 'in_review').length : 0;
  const since = sinceDate(user.createdAt, lang);
  const na = t('notAdded');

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
                <Chip size="small" color="primary" label={user.userType === 'Home Gardener' ? t('gardener') : t('farmer')} />
                {user.role === 'admin' && <Chip size="small" color="secondary" label={t('admin')} />}
                {since && <Typography variant="body2" color="text.secondary">{t('since', { d: since })}</Typography>}
              </Box>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
              {editing ? (
                <>
                  <Button key="cancel" onClick={() => setEditing(false)} disabled={saving}>{t('cancel')}</Button>
                  <Button key="save" type="submit" variant="contained" disabled={saving}>{saving ? t('saving') : t('saveChanges')}</Button>
                </>
              ) : (
                <>
                  <Button key="settings" variant="outlined" startIcon={<SettingsOutlinedIcon />} onClick={() => navigate('/app/settings')}>{t('settings')}</Button>
                  <Button key="edit" variant="contained" startIcon={<EditOutlinedIcon />} onClick={startEdit}>{t('editProfile')}</Button>
                </>
              )}
            </Box>
          </Box>

          {!editing && todo.length > 0 && (
            <Box mt={3}>
              <Box display="flex" justifyContent="space-between" mb={0.5}>
                <Typography variant="body2" fontWeight={600}>{t('complete', { n: completeness })}</Typography>
              </Box>
              <LinearProgress variant="determinate" value={completeness} sx={{ height: 8, borderRadius: 4, mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                {t('finish', { list: todo.join(t('and')) })}{' '}
                <Button key="doit" size="small" onClick={startEdit} sx={{ minHeight: 0, p: 0, px: 1 }}>{t('doIt')}</Button>
              </Typography>
            </Box>
          )}
          {saveError && <Alert severity="error" sx={{ mt: 2 }}>{saveError}</Alert>}
        </CardContent>
      </Card>

      {/* Activity */}
      <Box>
        <Typography variant="h6" mb={1.5}>{t('activity')}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<Inventory2OutlinedIcon />} label={t('inventory')} loading={activity.loading}
              value={inventory ? inventory.length : '—'}
              detail={inventory ? (inventory.length ? t('stock', { v: rupees(stockValue, lang) }) : t('noStock')) : t('failed')}
              onClick={() => navigate('/app/inventory')}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<ReportProblemOutlinedIcon />} label={t('reports')} loading={activity.loading}
              value={reports ? reports.length : '—'}
              detail={reports ? (reports.length ? t('awaiting', { n: openReports }) : t('noReports')) : t('failed')}
              onClick={() => navigate('/app/issues')}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              icon={<SmartToyOutlinedIcon />} label={t('questions')} loading={activity.loading}
              value={questions ? (questions.length >= 20 ? '20+' : questions.length) : '—'}
              detail={questions ? (questions.length ? t('kept') : t('askAbout')) : t('failed')}
              onClick={() => navigate('/app/assistant')}
            />
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3}>
        {/* Personal */}
        <Grid item xs={12} md={6}>
          <SectionCard title={t('personal')} icon={<BadgeOutlinedIcon />}>
            {editing ? (
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField label={t('name')} value={form.username} onChange={set('username')} required fullWidth
                  error={!!errors.username} helperText={errors.username || t('nameHelp')} inputProps={{ maxLength: 40 }} />
                <TextField label={t('phone')} value={form.phoneNumber} onChange={set('phoneNumber')} required fullWidth
                  type="tel" error={!!errors.phoneNumber} helperText={errors.phoneNumber || t('phoneHelp')} />
                <TextField label={t('email')} value={user.email || ''} disabled fullWidth helperText={t('emailFixed')} />
              </Box>
            ) : (
              <>
                <Field icon={<BadgeOutlinedIcon fontSize="small" />} label={t('name')} value={user.username} empty={na} />
                <Divider />
                <Field icon={<EmailOutlinedIcon fontSize="small" />} label={t('emailLabel')} value={user.email} empty={na} />
                <Divider />
                <Field icon={<PhoneOutlinedIcon fontSize="small" />} label={t('phone')} value={user.phoneNumber} empty={na} />
              </>
            )}
          </SectionCard>
        </Grid>

        {/* Farm */}
        <Grid item xs={12} md={6}>
          <SectionCard title={t('farm')} icon={<AgricultureOutlinedIcon />}>
            {editing ? (
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField label={t('farmId')} value={form.farmId} onChange={set('farmId')} fullWidth inputProps={{ inputMode: 'numeric' }}
                  error={!!errors.farmId} helperText={errors.farmId || t('farmIdHelp')} />
                <Button size="small" sx={{ alignSelf: 'flex-start', mt: -1 }} onClick={() => setHelp(true)}>{t('farmIdHow')}</Button>
                <Autocomplete
                  multiple freeSolo options={CROP_OPTIONS} value={form.preferredCrops}
                  onChange={(e, v) => setForm((f) => ({ ...f, preferredCrops: v.map((c) => c.trim()).filter(Boolean).slice(0, 30) }))}
                  renderInput={(params) => (
                    <TextField {...params} label={t('crops')} helperText={t('cropsHelp')} />
                  )}
                />
              </Box>
            ) : (
              <>
                <Field icon={<AgricultureOutlinedIcon fontSize="small" />} label={t('farmId')} value={user.farmId} empty={na} />
                <Divider />
                <Box display="flex" gap={1.5} py={1}>
                  <Box sx={{ color: 'text.secondary', mt: 0.3, display: 'flex' }}><SpaOutlinedIcon fontSize="small" /></Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">{t('crops')}</Typography>
                    {(user.preferredCrops || []).length ? (
                      <Box display="flex" gap={0.75} flexWrap="wrap" mt={0.5}>
                        {user.preferredCrops.map((c) => <Chip key={c} label={c} size="small" variant="outlined" color="primary" />)}
                      </Box>
                    ) : (
                      <Typography color="text.disabled">{t('noCrops')}</Typography>
                    )}
                  </Box>
                </Box>
              </>
            )}
          </SectionCard>
        </Grid>

        {/* Identity */}
        <Grid item xs={12}>
          <SectionCard title={t('identity')} icon={<LockOutlinedIcon />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Field icon={<LockOutlinedIcon fontSize="small" />} label={t('aadhaar')} value={user.aadharId} empty={t('notProvided')} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Field icon={<LockOutlinedIcon fontSize="small" />} label={t('pan')} value={user.panCardNumber} empty={t('notProvided')} />
              </Grid>
            </Grid>
            <Alert severity="info" icon={<LockOutlinedIcon fontSize="inherit" />} sx={{ mt: 1 }}>
              {t('idNote')}
            </Alert>
          </SectionCard>
        </Grid>
      </Grid>

      <Snackbar open={saved} autoHideDuration={3000} onClose={() => setSaved(false)}
        message={t('saved')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ mb: 8 }} />
      <FarmerIdHelp open={help} onClose={() => setHelp(false)} t={t} />
    </Box>
  );
};

export default Profile;
