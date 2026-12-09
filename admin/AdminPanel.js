import React, { useCallback, useEffect, useState } from 'react';
import {
  Box, Typography, Tabs, Tab, TextField, MenuItem, Button, Alert, Card, CardContent, Chip, Grid,
  CircularProgress, Link, Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
} from '@mui/material';
import { adminApi, getCurrentUser } from '../services/api';
import { useCopy, pick, districtName } from '../i18n';
import { CATEGORY_LABELS, SEVERITY_LABELS, STATUS_LABELS } from '../risk_management/IssueReports';
import { panelSx } from '../ui/Layout';
import InsightsReport from './InsightsReport';

const STATUS_KEYS = ['open', 'in_review', 'resolved', 'rejected'];
const SEVERITY_COLOR = { critical: 'error', high: 'warning', medium: 'info', low: 'default' };

const COPY = {
  en: {
    title: 'Admin', reportsTab: 'Issue reports', usersTab: 'Users', insightsTab: 'Daily report', severity: '{s} severity', farmer: 'Farmer', unknown: 'Unknown', phone: 'Phone',
    notGiven: 'not given', reported: 'Reported {d}', status: 'Status', note: 'Note to farmer', saving: 'Saving…', photo: 'Reported crop',
    noteHelp: 'The farmer sees this note on their report. Say what to do next or when you will visit.',
    savedMsg: 'Saved: {crop} report from {name} is now {status}.', none: 'No reports with status "{s}".',
    name: 'Name', email: 'Email', type: 'Type', role: 'Role', actions: 'Actions', you: ' (you)', active: 'active', disabled: 'disabled',
    removeAdmin: 'Remove admin', makeAdmin: 'Make admin', enable: 'Enable', disable: 'Disable', more: 'Load more', noUsers: 'No users.',
    qRemove: 'Remove admin rights from {n}?', qMake: "Make {n} an admin? They will be able to see every farmer's reports and phone number.",
    qEnable: "Enable {n}'s account?", qDisable: "Disable {n}'s account? They will be signed out and unable to log in.",
  },
  hi: {
    title: 'एडमिन', reportsTab: 'समस्या रिपोर्ट', usersTab: 'उपयोगकर्ता', insightsTab: 'दैनिक रिपोर्ट', severity: 'गंभीरता: {s}', farmer: 'किसान', unknown: 'अज्ञात', phone: 'फ़ोन',
    notGiven: 'नहीं दिया', reported: 'दर्ज: {d}', status: 'स्थिति', note: 'किसान के लिए नोट', saving: 'सहेजा जा रहा है…', photo: 'रिपोर्ट की गई फसल',
    noteHelp: 'किसान यह नोट अपनी रिपोर्ट पर देखेगा। आगे क्या करना है या आप कब आएँगे, लिखें।',
    savedMsg: 'सहेजा गया: {name} की {crop} रिपोर्ट अब "{status}" है।', none: '"{s}" स्थिति की कोई रिपोर्ट नहीं।',
    name: 'नाम', email: 'ईमेल', type: 'प्रकार', role: 'भूमिका', actions: 'कार्य', you: ' (आप)', active: 'सक्रिय', disabled: 'बंद',
    removeAdmin: 'एडमिन हटाएँ', makeAdmin: 'एडमिन बनाएँ', enable: 'चालू करें', disable: 'बंद करें', more: 'और देखें', noUsers: 'कोई उपयोगकर्ता नहीं।',
    qRemove: '{n} से एडमिन अधिकार हटाएँ?', qMake: '{n} को एडमिन बनाएँ? वे हर किसान की रिपोर्ट और फ़ोन नंबर देख सकेंगे।',
    qEnable: '{n} का खाता चालू करें?', qDisable: '{n} का खाता बंद करें? वे लॉग आउट हो जाएँगे और लॉग इन नहीं कर पाएँगे।',
  },
};

// --- Issue reports ------------------------------------------------------------

function ReportCard({ report, onSaved }) {
  const { t, lang } = useCopy(COPY);
  const [status, setStatus] = useState(report.status);
  const [note, setNote] = useState(report.adminNote || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const changed = status !== report.status || note !== (report.adminNote || '');

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      onSaved(await adminApi.updateReport(report.ownerId, report.id, { status, adminNote: note.trim() }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
          <Typography variant="subtitle1"><b>{report.crop}</b> · {pick(CATEGORY_LABELS[report.category], lang) || report.category}</Typography>
          <Box display="flex" gap={0.5} flexWrap="wrap">
            <Chip size="small" label={t('severity', { s: pick(SEVERITY_LABELS[report.severity], lang) })} color={SEVERITY_COLOR[report.severity] || 'default'} />
            <Chip size="small" variant="outlined" label={pick(STATUS_LABELS[report.status], lang)} color={STATUS_LABELS[report.status]?.color || 'default'} />
          </Box>
        </Box>
        <Typography variant="body2" sx={{ my: 1 }}>{report.description}</Typography>
        <Box sx={{ p: 1, my: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
          <Typography variant="body2"><b>{t('farmer')}:</b> {report.ownerName || t('unknown')}</Typography>
          <Typography variant="body2">
            <b>{t('phone')}:</b>{' '}
            {report.ownerPhone ? <Link href={`tel:${report.ownerPhone}`}>{report.ownerPhone}</Link> : t('notGiven')}
          </Typography>
          {report.district && <Typography variant="body2"><b>{t('district')}:</b> {districtName(report.district, lang)}</Typography>}
        </Box>
        {report.photoUrls.length > 0 && (
          <Box display="flex" gap={1} flexWrap="wrap" mb={1}>
            {report.photoUrls.map((u) => (
              <a key={u} href={u} target="_blank" rel="noreferrer">
                <img src={u} alt={t('photo')} referrerPolicy="no-referrer"
                  style={{ width: 'clamp(72px, 22vw, 96px)', height: 'clamp(72px, 22vw, 96px)', objectFit: 'cover', borderRadius: 2 }} />
              </a>
            ))}
          </Box>
        )}
        <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
          {t('reported', { d: new Date(report.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN') })}
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
        <Grid container spacing={1}>
          <Grid item xs={12} sm={4}>
            <TextField select size="small" label={t('status')} value={status} onChange={(e) => setStatus(e.target.value)} fullWidth>
              {STATUS_KEYS.map((v) => <MenuItem key={v} value={v}>{pick(STATUS_LABELS[v], lang)}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={8}>
            <TextField size="small" label={t('note')} value={note} onChange={(e) => setNote(e.target.value)}
              fullWidth multiline maxRows={4} inputProps={{ maxLength: 1000 }} helperText={t('noteHelp')} />
          </Grid>
        </Grid>
        <Button variant="contained" size="small" sx={{ mt: 1 }} disabled={!changed || busy} onClick={save}>
          {busy ? t('saving') : t('save')}
        </Button>
      </CardContent>
    </Card>
  );
}

function ReportQueue() {
  const { t, lang } = useCopy(COPY);
  const [status, setStatus] = useState('open');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    adminApi.reports(status).then(setReports).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [status]);

  const saved = (updated) => {
    // A report whose status changed leaves this list; otherwise refresh it in place.
    setReports((prev) => (updated.status === status
      ? prev.map((r) => (r.id === updated.id ? updated : r))
      : prev.filter((r) => r.id !== updated.id)));
    setNotice(t('savedMsg', { crop: updated.crop, name: updated.ownerName || t('farmer'), status: pick(STATUS_LABELS[updated.status], lang) }));
  };

  return (
    <Box>
      <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
        {STATUS_KEYS.map((v) => (
          <Chip key={v} label={pick(STATUS_LABELS[v], lang)} clickable color={status === v ? 'primary' : 'default'}
            variant={status === v ? 'filled' : 'outlined'} onClick={() => setStatus(v)} />
        ))}
      </Box>
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice(null)}>{notice}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <CircularProgress size={24} />}
      {!loading && !error && reports.length === 0 && (
        <Typography color="text.secondary">{t('none', { s: pick(STATUS_LABELS[status], lang) })}</Typography>
      )}
      <Grid container spacing={2}>
        {!loading && reports.map((r) => (
          <Grid item xs={12} md={6} key={r.id}><ReportCard report={r} onSaved={saved} /></Grid>
        ))}
      </Grid>
    </Box>
  );
}

// --- Users --------------------------------------------------------------------

function UserList() {
  const { t } = useCopy(COPY);
  const me = getCurrentUser();
  const [users, setUsers] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async (from) => {
    setLoading(true);
    setError(null);
    try {
      const page = await adminApi.users(from);
      setUsers((prev) => (from ? [...prev, ...page.items] : page.items));
      setCursor(page.nextCursor);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(null); }, [load]);

  const change = async (u, changes, question) => {
    if (!window.confirm(question)) return;
    setBusyId(u.id);
    setError(null);
    try {
      const updated = await adminApi.updateUser(u.id, changes);
      setUsers((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <TableContainer>
        <Table size="small" sx={{ minWidth: 760 }}>
          <TableHead>
            <TableRow>
              <TableCell>{t('name')}</TableCell>
              <TableCell>{t('email')}</TableCell>
              <TableCell>{t('phone')}</TableCell>
              <TableCell>{t('type')}</TableCell>
              <TableCell>{t('role')}</TableCell>
              <TableCell>{t('status')}</TableCell>
              <TableCell align="right">{t('actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => {
              const self = me && u.id === me.id;
              const busy = busyId === u.id;
              return (
                <TableRow key={u.id}>
                  <TableCell>{u.username}{self && t('you')}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.phoneNumber ? <Link href={`tel:${u.phoneNumber}`}>{u.phoneNumber}</Link> : '-'}</TableCell>
                  <TableCell>{u.userType}</TableCell>
                  <TableCell>
                    <Chip size="small" label={u.role} color={u.role === 'admin' ? 'primary' : 'default'} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={u.disabled ? t('disabled') : t('active')} color={u.disabled ? 'error' : 'success'}
                      variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {!self && (
                      <>
                        <Button size="small" disabled={busy} onClick={() => (u.role === 'admin'
                          ? change(u, { role: 'user' }, t('qRemove', { n: u.username }))
                          : change(u, { role: 'admin' }, t('qMake', { n: u.username })))}>
                          {u.role === 'admin' ? t('removeAdmin') : t('makeAdmin')}
                        </Button>
                        <Button size="small" color={u.disabled ? 'success' : 'error'} disabled={busy}
                          onClick={() => (u.disabled
                            ? change(u, { disabled: false }, t('qEnable', { n: u.username }))
                            : change(u, { disabled: true }, t('qDisable', { n: u.username })))}>
                          {u.disabled ? t('enable') : t('disable')}
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      {loading && <CircularProgress size={24} sx={{ mt: 2 }} />}
      {!loading && cursor && <Button sx={{ mt: 2 }} onClick={() => load(cursor)}>{t('more')}</Button>}
      {!loading && !error && users.length === 0 && <Typography color="text.secondary">{t('noUsers')}</Typography>}
    </Box>
  );
}

// --- Panel ----------------------------------------------------------------------

const AdminPanel = () => {
  const { t } = useCopy(COPY);
  const [section, setSection] = useState(0);
  return (
    <Box sx={panelSx}>
      <Typography variant="h6" gutterBottom>{t('title')}</Typography>
      <Tabs value={section} onChange={(e, i) => setSection(i)} variant="scrollable" scrollButtons={false} sx={{ mb: 3 }}>
        <Tab label={t('insightsTab')} />
        <Tab label={t('reportsTab')} />
        <Tab label={t('usersTab')} />
      </Tabs>
      {section === 0 && <InsightsReport />}
      {section === 1 && <ReportQueue />}
      {section === 2 && <UserList />}
    </Box>
  );
};

export default AdminPanel;
