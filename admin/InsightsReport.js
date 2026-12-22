import React, { useCallback, useEffect, useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Alert, Button, ButtonGroup, TextField, CircularProgress, LinearProgress,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Stack,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { adminApi } from '../services/api';
import { useCopy, pick, localeOf, baseLang } from '../i18n';
import { CATEGORY_LABELS, SEVERITY_LABELS, STATUS_LABELS } from '../risk_management/IssueReports';

// The admin's daily report: aggregates only (no names, emails or phones). A copy of each day's
// headline numbers is saved every morning by .github/workflows/daily-report.yml.
const COPY = {
  en: {
    valueNote: 'Estimates: typical Jharkhand yield × MSP (or typical mandi price for potato and tomato) minus typical cost of cultivation. Real results vary with variety, water, weather and the price on the day of sale.',
    freeNote: 'Free plans only (Render, Supabase, Groq, Google AI). These caps stop usage before any charge is possible.',
    today: 'Today so far', yesterday: 'Yesterday', day: 'Day', refresh: 'Refresh', download: 'Download (JSON)',
    generated: 'Made {t}. Counts only: no names, emails or phone numbers.', attention: 'Needs attention', allGood: 'Nothing needs attention.',
    k: {
      users: 'Registered users', newUsers: 'new today', active: 'Active today', activeSub: '{w} this week · {m} this month',
      ai: 'Kisaan AI questions', aiSub: '{n} farmers asked', crops: 'Crops tracked', cropsSub: '{a} acres · {f} farmers',
      net: 'Expected net from crops', netSub: 'gross {g}', stock: 'Stock value in app', stockSub: '{n} items',
      reports: 'Open problem reports', reportsSub: '{n} new · {o} waiting > 7 days', forum: 'Chaupal posts today', forumSub: '{r} replies',
    },
    trend: 'Last 14 days', series: { signups: 'New users', active: 'Active users', questions: 'AI questions', reports: 'Problem reports' },
    s: {
      users: 'Users and profiles', activity: 'Activity and security', ai: 'Kisaan AI', crops: 'Crops', value: 'Expected harvest value and profit',
      stock: 'Stock (inventory)', reports: 'Problem reports', forum: 'Kisaan Chaupal', platform: 'Running cost and free limits', history: 'Saved daily reports',
    },
    f: {
      farmers: 'Farmers', admins: 'Admins', disabled: 'Disabled', new7: 'New in 7 days', new30: 'New in 30 days', phone: 'Gave a phone number',
      fid: 'Added Farmer ID', complete: 'Profile complete', byType: 'Account type', prefCrops: 'Crops farmers grow (from profiles)',
      logins: 'Logins', failed: 'Failed logins', locked: 'Lockouts', regs: 'Sign-ups', deleted: 'Accounts deleted', blocked: 'AI questions blocked',
      stickiness: 'Daily / monthly active', reach: 'Active this month (of all users)', events: 'What people did today',
      q7: 'Questions in 7 days', askers7: 'Farmers who asked (7 days)', perAsker: 'Questions per farmer today', hindi: 'Asked in Hindi',
      grounded: 'Answered from the app guides (7 days)', topics: 'What farmers asked about (7 days)', cropsAsked: 'Crops asked about (7 days)',
      sources: 'Where answers came from', gaps: 'Recent questions the guides could not answer (add these to the guides)',
      active: 'Active crop seasons', finished: 'Finished', acres: 'Acres', attention: 'With a late or missed stage', started7: 'Started in 7 days',
      byCrop: 'By crop', crop: 'Crop', seasons: 'Seasons', farmersN: 'Farmers', harvestSoon: 'Harvest starting in the next 30 days', from: 'From',
      byDistrict: 'By district', district: 'District', quintals: 'Expected quintals', gross: 'Gross value', cost: 'Cost', net: 'Net profit',
      price: 'Price / q', yld: 'q / acre', total: 'Total', items: 'Items', value: 'Value', category: 'Type', produce: 'Produce in store', qty: 'Quantity',
      open: 'Open', over7: 'Waiting > 7 days', urgent: 'Serious and open', oldest: 'Oldest open (days)', resolve: 'Average time to resolve (hours)',
      status: 'Status', severity: 'Severity', posts: 'Posts', replies: 'Replies', likes: 'Likes', posters: 'Farmers who posted (7 days)',
      unanswered: 'Posts with no reply (7 days)', topPosts: 'Most liked this week', cost0: 'Running cost', revenue: 'Revenue',
      aiReq: 'AI requests today', aiTok: 'AI tokens today', embeds: 'Search embeddings today', noHistory: 'No saved days yet. The app saves each day by itself; the first one appears tomorrow.',
    },
    topics: { pest: 'Pests', disease: 'Diseases', weather: 'Weather', sowing: 'Sowing & seed', fertiliser: 'Fertiliser', irrigation: 'Water',
      harvest: 'Harvest & yield', market: 'Prices & selling', schemes: 'Schemes & loans', my_farm: 'Own farm records', other: 'Other' },
    srcs: { guide: 'App guides', web: 'Web', weather: 'Weather', farm: 'Farm records', community: 'Chaupal' },
    seasons: { kharif: 'Kharif', rabi: 'Rabi' },
    cats: { produce: 'Produce', seed: 'Seed', fertiliser: 'Fertiliser', pesticide: 'Pesticide', equipment: 'Equipment', other: 'Other' },
  },
  hi: {
    valueNote: 'अनुमान: झारखंड की सामान्य उपज × MSP (आलू-टमाटर के लिए सामान्य मंडी भाव) में से खेती की सामान्य लागत घटाकर। असली नतीजे किस्म, पानी, मौसम और बिक्री के दिन के भाव पर निर्भर हैं।',
    freeNote: 'सिर्फ़ मुफ़्त प्लान (Render, Supabase, Groq, Google AI)। ये सीमाएँ किसी भी खर्च से पहले इस्तेमाल रोक देती हैं।',
    today: 'आज अब तक', yesterday: 'कल', day: 'दिन', refresh: 'ताज़ा करें', download: 'डाउनलोड (JSON)',
    generated: '{t} पर बनी। सिर्फ़ गिनती: कोई नाम, ईमेल या फ़ोन नंबर नहीं।', attention: 'ध्यान दें', allGood: 'कुछ भी ध्यान देने लायक नहीं।',
    k: {
      users: 'पंजीकृत उपयोगकर्ता', newUsers: 'आज नए', active: 'आज सक्रिय', activeSub: 'इस हफ़्ते {w} · इस महीने {m}',
      ai: 'किसान AI सवाल', aiSub: '{n} किसानों ने पूछा', crops: 'दर्ज फसलें', cropsSub: '{a} एकड़ · {f} किसान',
      net: 'फसलों से अनुमानित मुनाफ़ा', netSub: 'कुल {g}', stock: 'ऐप में भंडार का मूल्य', stockSub: '{n} सामान',
      reports: 'खुली शिकायतें', reportsSub: '{n} नई · {o} 7 दिन से ज़्यादा', forum: 'आज चौपाल पोस्ट', forumSub: '{r} जवाब',
    },
    trend: 'पिछले 14 दिन', series: { signups: 'नए उपयोगकर्ता', active: 'सक्रिय उपयोगकर्ता', questions: 'AI सवाल', reports: 'शिकायतें' },
    s: {
      users: 'उपयोगकर्ता और प्रोफ़ाइल', activity: 'गतिविधि और सुरक्षा', ai: 'किसान AI', crops: 'फसलें', value: 'अनुमानित उपज मूल्य और मुनाफ़ा',
      stock: 'भंडार', reports: 'शिकायतें', forum: 'किसान चौपाल', platform: 'चलाने का खर्च और मुफ़्त सीमा', history: 'सहेजी गई दैनिक रिपोर्ट',
    },
    f: {
      farmers: 'किसान', admins: 'एडमिन', disabled: 'बंद खाते', new7: '7 दिन में नए', new30: '30 दिन में नए', phone: 'फ़ोन नंबर दिया',
      fid: 'किसान आईडी जोड़ी', complete: 'प्रोफ़ाइल पूरी', byType: 'खाते का प्रकार', prefCrops: 'किसान क्या उगाते हैं (प्रोफ़ाइल से)',
      logins: 'लॉगिन', failed: 'गलत लॉगिन', locked: 'लॉक हुए खाते', regs: 'नए पंजीकरण', deleted: 'हटाए गए खाते', blocked: 'रोके गए AI सवाल',
      stickiness: 'दैनिक / मासिक सक्रिय', reach: 'इस महीने सक्रिय (सभी में से)', events: 'आज लोगों ने क्या किया',
      q7: '7 दिन में सवाल', askers7: 'पूछने वाले किसान (7 दिन)', perAsker: 'आज प्रति किसान सवाल', hindi: 'हिंदी में पूछे',
      grounded: 'ऐप की गाइड से जवाब (7 दिन)', topics: 'किसानों ने किस बारे में पूछा (7 दिन)', cropsAsked: 'किन फसलों के बारे में पूछा (7 दिन)',
      sources: 'जवाब कहाँ से आए', gaps: 'हाल के सवाल जिनका जवाब गाइड में नहीं था (इन्हें गाइड में जोड़ें)',
      active: 'चालू फसल सीज़न', finished: 'पूरे हुए', acres: 'एकड़', attention: 'कोई चरण देर से या छूटा', started7: '7 दिन में शुरू',
      byCrop: 'फसल के अनुसार', crop: 'फसल', seasons: 'मौसम', farmersN: 'किसान', harvestSoon: 'अगले 30 दिन में शुरू होने वाली कटाई', from: 'से',
      byDistrict: 'ज़िले के अनुसार', district: 'ज़िला', quintals: 'अनुमानित क्विंटल', gross: 'कुल मूल्य', cost: 'लागत', net: 'शुद्ध मुनाफ़ा',
      price: 'दाम / क्विंटल', yld: 'क्विंटल / एकड़', total: 'कुल', items: 'सामान', value: 'मूल्य', category: 'प्रकार', produce: 'भंडार में उपज', qty: 'मात्रा',
      open: 'खुली', over7: '7 दिन से ज़्यादा इंतज़ार', urgent: 'गंभीर और खुली', oldest: 'सबसे पुरानी खुली (दिन)', resolve: 'सुलझाने में औसत समय (घंटे)',
      status: 'स्थिति', severity: 'गंभीरता', posts: 'पोस्ट', replies: 'जवाब', likes: 'पसंद', posters: 'पोस्ट करने वाले किसान (7 दिन)',
      unanswered: 'बिना जवाब की पोस्ट (7 दिन)', topPosts: 'इस हफ़्ते सबसे पसंद की गई', cost0: 'चलाने का खर्च', revenue: 'कमाई',
      aiReq: 'आज AI अनुरोध', aiTok: 'आज AI टोकन', embeds: 'आज खोज एम्बेडिंग', noHistory: 'अभी कोई दिन सहेजा नहीं गया। ऐप हर दिन ख़ुद सहेजता है; पहला कल दिखेगा।',
    },
    topics: { pest: 'कीट', disease: 'रोग', weather: 'मौसम', sowing: 'बुवाई और बीज', fertiliser: 'खाद', irrigation: 'पानी',
      harvest: 'कटाई और उपज', market: 'भाव और बिक्री', schemes: 'योजनाएँ और ऋण', my_farm: 'अपने खेत का रिकॉर्ड', other: 'अन्य' },
    srcs: { guide: 'ऐप गाइड', web: 'वेब', weather: 'मौसम', farm: 'खेत का रिकॉर्ड', community: 'चौपाल' },
    seasons: { kharif: 'खरीफ़', rabi: 'रबी' },
    cats: { produce: 'उपज', seed: 'बीज', fertiliser: 'खाद', pesticide: 'कीटनाशक', equipment: 'उपकरण', other: 'अन्य' },
  },
};

const CROPS = {
  rice: ['Rice (Paddy)', 'धान'], maize: ['Maize', 'मक्का'], madua: ['Madua (Ragi)', 'मडुआ'], arhar: ['Arhar', 'अरहर'], urad: ['Urad', 'उड़द'],
  groundnut: ['Groundnut', 'मूंगफली'], wheat: ['Wheat', 'गेहूँ'], chana: ['Chana', 'चना'], mustard: ['Mustard', 'सरसों'],
  potato: ['Potato', 'आलू'], tomato: ['Tomato', 'टमाटर'],
};

const num = (v) => (v === null || v === undefined ? '–' : Number(v).toLocaleString('en-IN'));
const rs = (v) => (v === null || v === undefined ? '–' : `₹${Math.round(Number(v)).toLocaleString('en-IN')}`);
const pct = (v) => (v === null || v === undefined ? '–' : `${v}%`);
const istDay = (offset = 0) => new Date(Date.now() + 5.5 * 3600e3 - offset * 86400e3).toISOString().slice(0, 10);

function Kpi({ label, value, sub }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography sx={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.2, mt: 0.5 }}>{value}</Typography>
        {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
      </CardContent>
    </Card>
  );
}

function Section({ title, children }) {
  return (
    <Card variant="outlined" component="section">
      <CardContent>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1.05rem', mb: 2 }}>{title}</Typography>
        {children}
      </CardContent>
    </Card>
  );
}

// Label: value pairs in two columns.
function Facts({ rows }) {
  return (
    <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr auto', sm: '1fr auto 1fr auto' }, columnGap: 2, rowGap: 1, m: 0 }}>
      {rows.map(([k, v]) => (
        <React.Fragment key={k}>
          <Typography component="dt" variant="body2" color="text.secondary">{k}</Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 700, textAlign: 'right' }}>{v}</Typography>
        </React.Fragment>
      ))}
    </Box>
  );
}

// A ranked list as thin horizontal bars: one hue, value as text beside each bar.
function Bars({ title, items, label = (k) => k, value = (i) => i.count, format = num }) {
  if (!items?.length) return null;
  const max = Math.max(...items.map(value), 1);
  return (
    <Box sx={{ mt: 2 }}>
      {title && <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{title}</Typography>}
      <Stack spacing={0.75} component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {items.map((i) => (
          <Box component="li" key={i.key ?? label(i.key, i)} sx={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 38%) 1fr auto', gap: 1, alignItems: 'center' }}>
            <Typography variant="body2" noWrap title={label(i.key, i)}>{label(i.key, i)}</Typography>
            <Box sx={{ height: 10, borderRadius: '0 4px 4px 0', bgcolor: 'primary.main', width: `${Math.max((value(i) / max) * 100, 2)}%` }} />
            <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 32, textAlign: 'right' }}>{format(value(i))}</Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

function SimpleTable({ head, rows, total }) {
  if (!rows.length) return null;
  return (
    <TableContainer sx={{ mt: 2 }}>
      <Table size="small">
        <TableHead><TableRow>{head.map((h, i) => <TableCell key={h} align={i ? 'right' : 'left'} sx={{ fontWeight: 700 }}>{h}</TableCell>)}</TableRow></TableHead>
        <TableBody>
          {rows.map((r, j) => <TableRow key={j}>{r.map((c, i) => <TableCell key={i} align={i ? 'right' : 'left'}>{c}</TableCell>)}</TableRow>)}
          {total && <TableRow>{total.map((c, i) => <TableCell key={i} align={i ? 'right' : 'left'} sx={{ fontWeight: 800 }}>{c}</TableCell>)}</TableRow>}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Small multiples: one single-series column chart per measure (never two scales on one chart).
function Trend({ data, t }) {
  return (
    <Grid container spacing={2}>
      {Object.keys(COPY.en.series).map((key) => (
        <Grid item xs={12} sm={6} md={3} key={key}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{t(`series.${key}`)}</Typography>
          <Box sx={{ height: 110 }} aria-label={`${t(`series.${key}`)}: ${data.map((d) => d[key]).join(', ')}`} role="img">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--mui-palette-divider)" />
                <XAxis dataKey="day" tickFormatter={(d) => d.slice(8)} tick={{ fontSize: 10 }} interval={3} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={28} />
                <Tooltip cursor={{ fill: 'var(--mui-palette-action-hover)' }} formatter={(v) => [v, t(`series.${key}`)]} />
                <Bar dataKey={key} fill="var(--mui-palette-primary-main)" radius={[4, 4, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}

export default function InsightsReport() {
  const { t, lang } = useCopy(COPY);
  const [day, setDay] = useState(istDay());
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const tf = (group) => (k) => t(`${group}.${k}`) === `${group}.${k}` ? k : t(`${group}.${k}`);
  const crop = (k) => (CROPS[k] ? CROPS[k][baseLang(lang) === 'hi' ? 1 : 0] : k);

  const load = useCallback(() => {
    setLoading(true); setError('');
    adminApi.insights(day).then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [day]);
  useEffect(load, [load]);
  useEffect(() => { adminApi.insightsHistory().then((h) => setHistory(h.items || [])).catch(() => {}); }, []);

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `ameer-kisaan-report-${data.day}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const controls = (
    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 3 }}>
      <ButtonGroup>
        <Button variant={day === istDay() ? 'contained' : 'outlined'} onClick={() => setDay(istDay())}>{t('today')}</Button>
        <Button variant={day === istDay(1) ? 'contained' : 'outlined'} onClick={() => setDay(istDay(1))}>{t('yesterday')}</Button>
      </ButtonGroup>
      <TextField type="date" size="small" label={t('day')} value={day} onChange={(e) => e.target.value && setDay(e.target.value)}
        InputLabelProps={{ shrink: true }} inputProps={{ max: istDay() }} />
      <Button startIcon={<RefreshRoundedIcon />} onClick={load} disabled={loading}>{t('refresh')}</Button>
      {data && <Button startIcon={<FileDownloadOutlinedIcon />} onClick={download}>{t('download')}</Button>}
    </Box>
  );

  if (!data) {
    return <Box>{controls}{error ? <Alert severity="error">{error}</Alert> : <CircularProgress size={24} aria-label={t('refresh')} />}</Box>;
  }
  const { users: u, activity: a, ai, crops: c, inventory: inv, reports: rep, forum: fo, platform: pl } = data;
  const ev = c.expectedValue;

  return (
    <Box>
      {controls}
      {loading && <LinearProgress sx={{ mb: 2 }} />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {t('generated', { t: new Date(data.generatedAt).toLocaleString(localeOf(lang)) })}
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1.05rem', mb: 1 }}>{t('attention')}</Typography>
        {data.alerts.length ? (
          <Stack spacing={1}>
            {data.alerts.map((al, i) => (
              <Alert key={i} severity={al.level === 'high' ? 'error' : al.level === 'medium' ? 'warning' : 'info'}>{pick(al, lang)}</Alert>
            ))}
          </Stack>
        ) : <Alert severity="success">{t('allGood')}</Alert>}
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          [t('k.users'), num(u.total), `+${num(u.newToday)} ${t('k.newUsers')}`],
          [t('k.active'), num(a.dailyActive), t('k.activeSub', { w: num(a.weeklyActive), m: num(a.monthlyActive) })],
          [t('k.ai'), num(ai.questionsToday), t('k.aiSub', { n: num(ai.askersToday) })],
          [t('k.crops'), num(c.active), t('k.cropsSub', { a: num(c.acres), f: num(c.farmersTracking) })],
          [t('k.net'), rs(ev.totals.netRs), t('k.netSub', { g: rs(ev.totals.grossRs) })],
          [t('k.stock'), rs(inv.valueRs), t('k.stockSub', { n: num(inv.items) })],
          [t('k.reports'), num(rep.open), t('k.reportsSub', { n: num(rep.newToday), o: num(rep.openOver7d) })],
          [t('k.forum'), num(fo.postsToday), t('k.forumSub', { r: num(fo.repliesToday) })],
        ].map(([label, value, sub]) => <Grid item xs={6} md={3} key={label}><Kpi label={label} value={value} sub={sub} /></Grid>)}
      </Grid>

      <Stack spacing={2}>
        <Section title={t('trend')}><Trend data={data.trend} t={t} /></Section>

        <Section title={t('s.value')}>
          <SimpleTable head={[t('f.crop'), t('f.acres'), t('f.yld'), t('f.quintals'), t('f.price'), t('f.gross'), t('f.cost'), t('f.net')]}
            rows={ev.rows.map((r) => [crop(r.crop), num(r.acres), num(r.yieldPerAcre), num(r.quintals), rs(r.pricePerQ), rs(r.grossRs), rs(r.costRs), rs(r.netRs)])}
            total={ev.rows.length > 1 ? [t('f.total'), num(c.acres), '', num(ev.totals.quintals), '', rs(ev.totals.grossRs), rs(ev.totals.costRs), rs(ev.totals.netRs)] : null} />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>{t('valueNote')}</Typography>
        </Section>

        <Section title={t('s.ai')}>
          <Facts rows={[[t('f.q7'), num(ai.questions7d)], [t('f.askers7'), num(ai.askers7d)], [t('f.perAsker'), num(ai.perAskerToday)],
            [t('f.hindi'), pct(ai.hindiPct)], [t('f.grounded'), pct(ai.groundedPct7d)], [t('f.blocked'), num(a.aiBlocked)]]} />
          <Bars title={t('f.topics')} items={ai.topics7d} label={tf('topics')} />
          <Bars title={t('f.cropsAsked')} items={ai.cropsAsked7d} label={crop} />
          <Bars title={t('f.sources')} items={ai.sources7d} label={tf('srcs')} />
          {ai.gaps7d.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{t('f.gaps')}</Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{ai.gaps7d.map((q, i) => <Typography component="li" variant="body2" key={i} sx={{ mb: 0.5 }}>{q}</Typography>)}</Box>
            </Box>
          )}
        </Section>

        <Section title={t('s.crops')}>
          <Facts rows={[[t('f.active'), num(c.active)], [t('f.finished'), num(c.finished)], [t('f.acres'), num(c.acres)],
            [t('f.attention'), num(c.needAttention)], [t('f.started7'), num(c.startedLast7d)], [t('f.farmersN'), num(c.farmersTracking)]]} />
          <SimpleTable head={[t('f.crop'), t('f.farmersN'), t('f.active'), t('f.acres')]}
            rows={c.byCrop.map((r) => [crop(r.crop), num(r.farmers), num(r.cycles), num(r.acres)])} />
          {c.harvestNext30d.length > 0 && <>
            <Typography variant="body2" sx={{ fontWeight: 700, mt: 2 }}>{t('f.harvestSoon')}</Typography>
            <SimpleTable head={[t('f.crop'), t('f.from'), t('f.active'), t('f.acres')]}
              rows={c.harvestNext30d.map((r) => [crop(r.crop), r.from, num(r.cycles), num(r.acres)])} />
          </>}
          <Bars title={t('f.byDistrict')} items={c.byDistrict} label={(k, i) => i.district} value={(i) => i.acres} />
          <Bars title={t('f.seasons')} items={c.bySeason} label={tf('seasons')} />
        </Section>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Section title={t('s.users')}>
              <Facts rows={[[t('f.farmers'), num(u.farmers)], [t('f.admins'), num(u.admins)], [t('f.new7'), num(u.new7d)], [t('f.new30'), num(u.new30d)],
                [t('f.phone'), pct(u.withPhonePct)], [t('f.fid'), pct(u.withFarmerIdPct)], [t('f.complete'), pct(u.profileCompletePct)], [t('f.disabled'), num(u.disabled)]]} />
              <Bars title={t('f.prefCrops')} items={u.preferredCrops} label={crop} />
              <Bars title={t('f.byType')} items={u.byType} />
            </Section>
          </Grid>
          <Grid item xs={12} md={6}>
            <Section title={t('s.activity')}>
              <Facts rows={[[t('f.logins'), num(a.logins)], [t('f.regs'), num(a.registrations)], [t('f.failed'), num(a.failedLogins)],
                [t('f.locked'), num(a.lockedAccounts)], [t('f.stickiness'), pct(a.stickinessPct)], [t('f.reach'), pct(a.activeOfAllPct)], [t('f.deleted'), num(a.deletedAccounts)]]} />
              <Bars title={t('f.events')} items={a.events} />
            </Section>
          </Grid>
          <Grid item xs={12} md={6}>
            <Section title={t('s.reports')}>
              <Facts rows={[[t('f.open'), num(rep.open)], [t('f.urgent'), num(rep.urgentOpen)], [t('f.over7'), num(rep.openOver7d)],
                [t('f.oldest'), num(rep.oldestOpenDays)], [t('f.resolve'), num(rep.avgResolveHours)], [t('f.total'), num(rep.total)]]} />
              <Bars title={t('f.status')} items={rep.byStatus} label={(k) => pick(STATUS_LABELS[k], lang) || k} />
              <Bars title={t('f.category')} items={rep.byCategory} label={(k) => pick(CATEGORY_LABELS[k], lang) || k} />
              <Bars title={t('f.severity')} items={rep.bySeverity} label={(k) => pick(SEVERITY_LABELS[k], lang) || k} />
              <Bars title={t('f.byDistrict')} items={rep.byDistrict} />
            </Section>
          </Grid>
          <Grid item xs={12} md={6}>
            <Section title={t('s.stock')}>
              <Facts rows={[[t('f.items'), num(inv.items)], [t('f.farmersN'), num(inv.farmers)], [t('f.value'), rs(inv.valueRs)]]} />
              <Bars title={t('f.category')} items={inv.byCategory} label={(k, i) => tf('cats')(i.category)} value={(i) => i.valueRs} format={rs} />
              <SimpleTable head={[t('f.produce'), t('f.qty')]} rows={inv.produce.map((p) => [p.product, `${num(p.quantity)} ${p.unit}`])} />
            </Section>
          </Grid>
          <Grid item xs={12} md={6}>
            <Section title={t('s.forum')}>
              <Facts rows={[[t('f.posts'), num(fo.posts)], [t('f.replies'), num(fo.replies)], [t('f.likes'), num(fo.likes)],
                [t('f.posters'), num(fo.posters7d)], [t('f.unanswered'), num(fo.unanswered7d)]]} />
              {fo.topPosts7d.length > 0 && <>
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>{t('f.topPosts')}</Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{fo.topPosts7d.map((p, i) => <Typography component="li" variant="body2" key={i} sx={{ mb: 0.5 }}>{p.text} ({num(p.likes)} ♥)</Typography>)}</Box>
              </>}
            </Section>
          </Grid>
          <Grid item xs={12} md={6}>
            <Section title={t('s.platform')}>
              <Facts rows={[[t('f.cost0'), rs(pl.runningCostRs)], [t('f.revenue'), rs(pl.revenueRs)]]} />
              {[[t('f.aiReq'), pl.aiRequestsToday, pl.aiRequestsCap], [t('f.aiTok'), pl.aiTokensToday, pl.aiTokensCap], [t('f.embeds'), pl.embeddingsToday, pl.embeddingsCap]].map(([label, used, cap]) => (
                <Box key={label} sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">{label}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{num(used)} / {num(cap)}</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={cap ? Math.min((100 * used) / cap, 100) : 0} aria-label={label}
                    color={cap && used / cap >= 0.7 ? 'warning' : 'primary'} sx={{ height: 8, borderRadius: 999, mt: 0.5 }} />
                </Box>
              ))}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>{t('freeNote')}</Typography>
            </Section>
          </Grid>
        </Grid>

        <Section title={t('s.history')}>
          {history.length ? (
            <SimpleTable head={[t('day'), t('k.users'), t('k.active'), t('k.ai'), t('k.crops'), t('k.net'), t('k.reports'), t('attention')]}
              rows={history.slice().reverse().map((h) => [
                <Button size="small" onClick={() => setDay(h.day)} sx={{ minWidth: 0, p: 0 }}>{h.day}</Button>,
                num(h.users), num(h.dailyActive), num(h.aiQuestions), num(h.activeCrops), rs(h.expectedNetRs), num(h.openReports), num(h.alertCount)])} />
          ) : <Typography variant="body2" color="text.secondary">{t('f.noHistory')}</Typography>}
        </Section>
      </Stack>
    </Box>
  );
}
