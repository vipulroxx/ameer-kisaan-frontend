import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, CircularProgress, Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton,
  TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, Tooltip, Card, CardContent, useMediaQuery, MenuItem,
  Grid, Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { inventoryApi } from '../services/api';
import { useCopy, pick } from '../i18n';
import { todayIso } from '../dashboard/cropCopy';
import ScreenHeader from '../ui/ScreenHeader';
import EmptyState from '../ui/EmptyState';
import { Harvest } from '../ui/Illustrations';

const S = (en, hi) => ({ en, hi });
export const CATEGORIES = {
  produce: S('Harvested produce', 'उपज'), seed: S('Seed', 'बीज'), fertiliser: S('Fertiliser', 'खाद'),
  pesticide: S('Pesticide', 'कीटनाशक'), equipment: S('Equipment', 'उपकरण'), other: S('Other', 'अन्य'),
};
export const UNITS = {
  kg: S('kg', 'किलो'), quintal: S('quintal', 'क्विंटल'), tonne: S('tonne', 'टन'), litre: S('litre', 'लीटर'), piece: S('piece', 'नग'), packet: S('packet', 'पैकेट'),
};
const DEFAULT_UNIT = { produce: 'quintal', seed: 'kg', fertiliser: 'kg', pesticide: 'litre', equipment: 'piece', other: 'kg' };
const GRADES = ['', 'A', 'B', 'C', 'FAQ'];
const PACKAGING = {
  '': S('—', '—'), 'Jute bag': S('Jute bag', 'जूट की बोरी'), 'Plastic sack': S('Plastic sack', 'प्लास्टिक बोरी'),
  Crate: S('Crate', 'क्रेट'), Box: S('Box', 'डिब्बा'), Bottle: S('Bottle', 'बोतल'), Loose: S('Loose', 'खुला'),
};

const COPY = {
  en: {
    title: 'My inventory', short: 'Produce, seed, fertiliser and tools in one place.', intro: 'Keep track of what you have in store: produce, seed, fertiliser, pesticide and equipment.',
    add: 'Add item', editTitle: 'Edit item', addTitle: 'Add item', empty: 'Nothing recorded yet. Use "Add item" to record your stock.',
    name: 'Name', category: 'Type', variety: 'Variety / brand', quantity: 'Quantity', unit: 'Unit', price: 'Price per {unit} (₹)',
    harvestDate: 'Harvest date', grade: 'Quality grade', packaging: 'Packaging', value: 'Value', actions: 'Actions', all: 'All',
    total: 'Stock value: ₹{v}', confirmDelete: 'Delete "{name}"?', update: 'Update',
    gradeHelp: 'FAQ = Fair Average Quality, the grade used for MSP procurement',
    errors: { name: 'Enter a name.', variety: 'Enter the variety or brand.', quantity: 'Enter a quantity above 0.', price: 'Enter a price of 0 or more.', future: 'Harvest date cannot be in the future.' },
  },
  hi: {
    title: 'मेरा भंडार', short: 'उपज, बीज, खाद और औज़ार का हिसाब एक जगह।', intro: 'भंडार में क्या है उसका हिसाब रखें: उपज, बीज, खाद, कीटनाशक और उपकरण।',
    add: 'सामान जोड़ें', editTitle: 'सामान बदलें', addTitle: 'सामान जोड़ें', empty: 'अभी कुछ दर्ज नहीं। "सामान जोड़ें" से अपना भंडार दर्ज करें।',
    name: 'नाम', category: 'प्रकार', variety: 'किस्म / ब्रांड', quantity: 'मात्रा', unit: 'इकाई', price: 'प्रति {unit} दाम (₹)',
    harvestDate: 'कटाई की तारीख', grade: 'गुणवत्ता ग्रेड', packaging: 'पैकिंग', value: 'मूल्य', actions: 'कार्य', all: 'सभी',
    total: 'भंडार का मूल्य: ₹{v}', confirmDelete: '"{name}" हटाएँ?', update: 'अपडेट करें',
    gradeHelp: 'FAQ = औसत अच्छी गुणवत्ता, MSP ख़रीद में यही ग्रेड लगता है',
    errors: { name: 'नाम लिखें।', variety: 'किस्म या ब्रांड लिखें।', quantity: '0 से ज़्यादा मात्रा लिखें।', price: '0 या उससे ज़्यादा दाम लिखें।', future: 'कटाई की तारीख आगे की नहीं हो सकती।' },
  },
};

const blank = { productName: '', category: 'produce', unit: 'quintal', variety: '', quantity: '', price: '', harvestDate: '', qualityGrade: '', packagingType: '' };
const money = (n, lang) => Number(n || 0).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { maximumFractionDigits: 0 });

export function validateItem(f) {
  const e = {};
  if (!f.productName.trim()) e.productName = 'name';
  if (!f.variety.trim()) e.variety = 'variety';
  if (!(Number(f.quantity) > 0)) e.quantity = 'quantity';
  if (f.price === '' || !(Number(f.price) >= 0)) e.price = 'price';
  if (f.harvestDate && f.harvestDate > todayIso()) e.harvestDate = 'future';
  return e;
}

function ItemDialog({ item, onClose, onSaved, t, lang }) {
  const [f, setF] = useState(item ? { ...blank, ...item, harvestDate: item.harvestDate || '' } : blank);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v, ...(k === 'category' && !item ? { unit: DEFAULT_UNIT[v] } : {}) }));
    setErrors((x) => ({ ...x, [k]: '' }));
  };
  const save = async (ev) => {
    ev.preventDefault();
    const e = validateItem(f);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const body = {
        productName: f.productName.trim(), category: f.category, unit: f.unit, variety: f.variety.trim(),
        quantity: Number(f.quantity), price: Number(f.price), harvestDate: ['produce', 'seed'].includes(f.category) && f.harvestDate ? f.harvestDate : null,
        qualityGrade: f.qualityGrade, packagingType: f.packagingType,
      };
      onSaved(item ? await inventoryApi.update(item.id, body) : await inventoryApi.create(body), !item);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const err = (k) => (errors[k] ? t(`errors.${errors[k]}`) : ' ');
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ component: 'form', onSubmit: save, noValidate: true }}>
      <DialogTitle>{item ? t('editTitle') : t('addTitle')}</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}><TextField select fullWidth label={t('category')} value={f.category} onChange={set('category')}>
            {Object.entries(CATEGORIES).map(([k, v]) => <MenuItem key={k} value={k}>{pick(v, lang)}</MenuItem>)}
          </TextField></Grid>
          <Grid item xs={12} sm={6}><TextField fullWidth required label={t('name')} name="productName" value={f.productName} onChange={set('productName')} inputProps={{ maxLength: 80 }} error={!!errors.productName} helperText={err('productName')} /></Grid>
          <Grid item xs={12}><TextField fullWidth required label={t('variety')} name="variety" value={f.variety} onChange={set('variety')} inputProps={{ maxLength: 80 }} error={!!errors.variety} helperText={err('variety')} /></Grid>
          <Grid item xs={7} sm={4}><TextField fullWidth required type="number" label={t('quantity')} name="quantity" value={f.quantity} onChange={set('quantity')} inputProps={{ min: 0, step: 'any', inputMode: 'decimal' }} error={!!errors.quantity} helperText={err('quantity')} /></Grid>
          <Grid item xs={5} sm={3}><TextField select fullWidth label={t('unit')} value={f.unit} onChange={set('unit')}>
            {Object.entries(UNITS).map(([k, v]) => <MenuItem key={k} value={k}>{pick(v, lang)}</MenuItem>)}
          </TextField></Grid>
          <Grid item xs={12} sm={5}><TextField fullWidth required type="number" label={t('price', { unit: pick(UNITS[f.unit], lang) })} name="price" value={f.price} onChange={set('price')} inputProps={{ min: 0, step: 'any', inputMode: 'decimal' }} error={!!errors.price} helperText={err('price')} /></Grid>
          {['produce', 'seed'].includes(f.category) && (
            <Grid item xs={12} sm={6}><TextField fullWidth type="date" label={t('harvestDate')} name="harvestDate" value={f.harvestDate} onChange={set('harvestDate')} InputLabelProps={{ shrink: true }} inputProps={{ max: todayIso() }} error={!!errors.harvestDate} helperText={err('harvestDate')} /></Grid>
          )}
          <Grid item xs={12} sm={6}><TextField select fullWidth label={`${t('grade')} (${t('optional')})`} value={f.qualityGrade} onChange={set('qualityGrade')} helperText={t('gradeHelp')}>
            {GRADES.map((g) => <MenuItem key={g || 'none'} value={g}>{g || '—'}</MenuItem>)}
          </TextField></Grid>
          <Grid item xs={12} sm={6}><TextField select fullWidth label={`${t('packaging')} (${t('optional')})`} value={f.packagingType} onChange={set('packagingType')}>
            {Object.entries(PACKAGING).map(([k, v]) => <MenuItem key={k || 'none'} value={k}>{pick(v, lang)}</MenuItem>)}
          </TextField></Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button type="submit" variant="contained" disabled={saving}>{item ? t('update') : t('save')}</Button>
      </DialogActions>
    </Dialog>
  );
}

const InventoryManagement = () => {
  const { t, lang } = useCopy(COPY);
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, object = edit
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await inventoryApi.list());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = items.filter((i) => filter === 'all' || (i.category || 'produce') === filter);
  const total = useMemo(() => shown.reduce((s, i) => s + i.quantity * i.price, 0), [shown]);
  const remove = async (item) => {
    if (!window.confirm(t('confirmDelete', { name: item.productName }))) return;
    try {
      await inventoryApi.remove(item.id);
      setItems((prev) => prev.filter((p) => p.id !== item.id));
    } catch (e) {
      setError(e.message);
    }
  };
  const saved = (item, isNew) => {
    setItems((prev) => (isNew ? [item, ...prev] : prev.map((p) => (p.id === item.id ? item : p))));
    setEditing(undefined);
  };
  const unit = (i) => pick(UNITS[i.unit || 'kg'], lang);
  const cat = (i) => pick(CATEGORIES[i.category || 'produce'], lang);
  const actions = (i) => (
    <>
      <Tooltip title={t('edit')}><IconButton color="primary" aria-label={t('edit')} onClick={() => setEditing(i)}><EditIcon /></IconButton></Tooltip>
      <Tooltip title={t('delete')}><IconButton color="error" aria-label={t('delete')} onClick={() => remove(i)}><DeleteIcon /></IconButton></Tooltip>
    </>
  );

  return (
    <>
    <ScreenHeader title={t('title')} subtitle={t('short')} speak={[t('title'), t('intro')]} art={<Harvest />}
      action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditing(null)}>{t('add')}</Button>} />
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={2}>
        {/* One scrollable row of pills; aria-pressed tells screen readers which is on. */}
        <Box role="group" aria-label={t('category')} sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, maxWidth: '100%' }}>
          {[['all', t('all')], ...Object.entries(CATEGORIES).map(([k, v]) => [k, pick(v, lang)])].map(([k, label]) => (
            <Chip key={k} label={label} clickable aria-pressed={filter === k} onClick={() => setFilter(k)}
              color={filter === k ? 'primary' : 'default'} variant={filter === k ? 'filled' : 'outlined'}
              sx={{ flexShrink: 0, minHeight: 36 }} />
          ))}
        </Box>
        {shown.length > 0 && <Chip color="success" label={t('total', { v: money(total, lang) })} />}
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {loading && <CircularProgress size={24} />}
      {!loading && items.length === 0 && (
        <EmptyState art={<Harvest />} text={t('empty')} />
      )}
      {shown.length > 0 && (isPhone ? (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {shown.map((i) => (
            <Card key={i.id} variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{i.productName}</Typography>
                    <Typography variant="caption" color="text.secondary">{cat(i)} · {i.variety}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', mt: -1, mr: -1 }}>{actions(i)}</Box>
                </Box>
                <Typography variant="body2" sx={{ mt: 1 }}>{i.quantity} {unit(i)} × ₹{money(i.price, lang)} = <b>₹{money(i.quantity * i.price, lang)}</b></Typography>
                <Typography variant="caption" color="text.secondary">{[i.harvestDate, i.qualityGrade, i.packagingType].filter(Boolean).join(' · ')}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'grey.50' } }}>
                <TableCell>{t('name')}</TableCell><TableCell>{t('category')}</TableCell><TableCell>{t('variety')}</TableCell>
                <TableCell align="right">{t('quantity')}</TableCell><TableCell align="right">₹ / {t('unit')}</TableCell><TableCell align="right">{t('value')}</TableCell>
                <TableCell>{t('harvestDate')}</TableCell><TableCell>{t('grade')}</TableCell><TableCell>{t('packaging')}</TableCell><TableCell align="right">{t('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shown.map((i) => (
                <TableRow key={i.id} hover>
                  <TableCell>{i.productName}</TableCell><TableCell>{cat(i)}</TableCell><TableCell>{i.variety}</TableCell>
                  <TableCell align="right">{i.quantity} {unit(i)}</TableCell><TableCell align="right">{money(i.price, lang)}</TableCell>
                  <TableCell align="right"><b>{money(i.quantity * i.price, lang)}</b></TableCell>
                  <TableCell>{i.harvestDate || '—'}</TableCell><TableCell>{i.qualityGrade || '—'}</TableCell>
                  <TableCell>{pick(PACKAGING[i.packagingType], lang) || i.packagingType || '—'}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{actions(i)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ))}
      {editing !== undefined && <ItemDialog item={editing} t={t} lang={lang} onClose={() => setEditing(undefined)} onSaved={saved} />}
    </Box>
    </>
  );
};

export default InventoryManagement;
