import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Card, CardContent, Grid, Typography, Alert, Skeleton, Stack, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Bar, Line } from 'react-chartjs-2';
import '../../chartSetup';
import { FaThermometerHalf, FaWind, FaTint, FaCloudRain, FaSun, FaMoon, FaCloud, FaCloudSun } from 'react-icons/fa';
import { savePreferences } from '../services/preferences';
import { placeName, savedPlace } from '../services/places';
import PlacePicker from './PlacePicker';
import { useAppearance } from '../services/appearance';
import ScreenHeader from '../ui/ScreenHeader';
import ReadAloud from '../ui/ReadAloud';
import { Sky } from '../ui/Illustrations';
import { useCopy } from '../i18n';

// Chart colours for each scheme (chart.js needs concrete colours, not CSS variables).
const CHART = {
  light: { hot: '#d84315', cold: '#1565c0', rain: 'rgba(30,136,229,0.45)', rainFill: 'rgba(30,136,229,0.15)', rainLine: '#1e88e5', grid: 'rgba(23,35,26,0.08)', text: '#46534a' },
  dark: { hot: '#ff9e66', cold: '#7cb8ff', rain: 'rgba(108,195,245,0.5)', rainFill: 'rgba(108,195,245,0.18)', rainLine: '#6cc3f5', grid: 'rgba(233,240,234,0.10)', text: '#aebcb2' },
};

// District headquarters, same table as the API's agent tools.
export const COORDS = {
  Bokaro: [23.669, 86.151], Chatra: [24.207, 84.871], Deoghar: [24.482, 86.695], Dhanbad: [23.795, 86.43], Dumka: [24.268, 87.249],
  'East Singhbhum': [22.805, 86.203], Garhwa: [24.16, 83.807], Giridih: [24.19, 86.3], Godda: [24.827, 87.213], Gumla: [23.044, 84.54],
  Hazaribagh: [23.992, 85.361], Jamtara: [23.963, 86.803], Khunti: [23.072, 85.279], Koderma: [24.468, 85.594], Latehar: [23.744, 84.499],
  Lohardaga: [23.435, 84.682], Pakur: [24.638, 87.84], Palamu: [24.035, 84.067], Ramgarh: [23.63, 85.521], Ranchi: [23.344, 85.31],
  Sahibganj: [25.243, 87.646], 'Seraikela Kharsawan': [22.7, 85.93], Simdega: [22.617, 84.513], 'West Singhbhum': [22.556, 85.807],
};

export const WEATHER_COPY = {
  en: {
    title: 'Weather for farming', now: 'Right now', feels: 'Feels like {n}°C', humidity: 'Humidity', wind: 'Wind', rain: 'Rain',
    sunrise: 'Sunrise', sunset: 'Sunset', week: 'Next 7 days', hourly: 'Next 48 hours', advice: 'What this means for your farm',
    max: 'Max °C', min: 'Min °C', rainMm: 'Rain (mm)', temp: 'Temperature °C', hum: 'Humidity %', rainChance: 'Rain chance %',
    error: 'Could not load the weather. Check your internet and try again.', source: 'Forecast: Open-Meteo (free, updated hourly). Times are local to the place; a district means its headquarters.',
    adv: {
      spray: 'Good time to spray or apply fertiliser: {when} (low wind, no rain expected).',
      noSpray: 'No good spraying window in the next 24 hours (wind or rain). Wait, or the chemical will be wasted.',
      heavyRain: 'Heavy rain ({mm} mm) expected on {day}. Do not spray or top-dress before it; clear field drains.',
      dry: 'Almost no rain in the next 7 days. Irrigate crops at flowering and grain-filling first; mulch to save moisture.',
      heat: 'Very hot ({t}°C) on {day}. Irrigate in the evening, avoid spraying at midday, give animals shade and water.',
      frost: 'Cold night ({t}°C) on {day}: frost risk for potato, mustard and vegetables. Give a light irrigation in the evening.',
      fungus: 'Warm and humid: high risk of fungal disease (blast, blight). Check leaves for spots and avoid excess urea.',
      ok: 'No weather risks expected this week. Normal field work can go ahead.',
    },
    codes: { 0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 51: 'Drizzle', 61: 'Rain', 63: 'Rain', 65: 'Heavy rain', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 95: 'Thunderstorm', 96: 'Thunderstorm with hail' },
  },
  hi: {
    title: 'खेती के लिए मौसम', now: 'अभी', feels: 'महसूस {n}°C', humidity: 'नमी', wind: 'हवा', rain: 'बारिश',
    sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', week: 'अगले 7 दिन', hourly: 'अगले 48 घंटे', advice: 'आपके खेत के लिए इसका मतलब',
    max: 'अधिकतम °C', min: 'न्यूनतम °C', rainMm: 'बारिश (मिमी)', temp: 'तापमान °C', hum: 'नमी %', rainChance: 'बारिश की संभावना %',
    error: 'मौसम लोड नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें।', source: 'पूर्वानुमान: Open-Meteo (निःशुल्क, हर घंटे अपडेट)। समय उसी जगह का है; ज़िले का मतलब ज़िला मुख्यालय।',
    adv: {
      spray: 'छिड़काव या खाद डालने का अच्छा समय: {when} (हवा कम, बारिश नहीं)।',
      noSpray: 'अगले 24 घंटे में छिड़काव का अच्छा समय नहीं (हवा या बारिश)। रुकें, वरना दवा बेकार जाएगी।',
      heavyRain: '{day} को भारी बारिश ({mm} मिमी) की संभावना। उससे पहले छिड़काव या खाद न डालें; खेत की नालियाँ साफ़ करें।',
      dry: 'अगले 7 दिन लगभग बारिश नहीं। पहले फूल और दाना भरने वाली फसल की सिंचाई करें; नमी बचाने के लिए मल्च करें।',
      heat: '{day} को बहुत गर्मी ({t}°C)। शाम को सिंचाई करें, दोपहर में छिड़काव न करें, पशुओं को छाया और पानी दें।',
      frost: '{day} की रात ठंडी ({t}°C): आलू, सरसों और सब्ज़ियों पर पाले का ख़तरा। शाम को हल्की सिंचाई करें।',
      fungus: 'गर्म और नम मौसम: फफूंद रोग (ब्लास्ट, झुलसा) का ख़तरा ज़्यादा। पत्तियों पर धब्बे देखें और ज़्यादा यूरिया न दें।',
      ok: 'इस हफ़्ते मौसम से कोई ख़तरा नहीं। खेत का सामान्य काम कर सकते हैं।',
    },
    codes: { 0: 'साफ़ आसमान', 1: 'ज़्यादातर साफ़', 2: 'आंशिक बादल', 3: 'बादल', 45: 'कोहरा', 51: 'बूंदाबांदी', 61: 'बारिश', 63: 'बारिश', 65: 'भारी बारिश', 80: 'बौछारें', 81: 'बौछारें', 82: 'तेज़ बौछारें', 95: 'आंधी-तूफ़ान', 96: 'ओलों के साथ तूफ़ान' },
  },
};

const locale = (lang) => (lang === 'hi' ? 'hi-IN' : 'en-IN');
const weekday = (iso, lang) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale(lang), { weekday: 'short' });
const dayNum = (iso, lang) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale(lang), { day: 'numeric', month: 'short' });
// Icon and colour for a WMO weather code.
const codeIcon = (code) => {
  if (code >= 51) return [FaCloudRain, '#1e88e5'];
  if (code >= 45) return [FaCloud, '#78909c'];
  if (code >= 2) return [FaCloudSun, '#f2a33a'];
  return [FaSun, '#f2a33a'];
};
const dayName = (iso, lang) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale(lang), { weekday: 'short', day: 'numeric', month: 'short' });
const hourName = (iso, lang) => new Date(iso).toLocaleTimeString(locale(lang), { hour: 'numeric' });

// The clock at the forecast's place, as a Date that reads the same as the forecast's own local times.
export const nowAt = (w, now = new Date()) => (Number.isFinite(w?.utc_offset_seconds)
  ? new Date(now.getTime() + (w.utc_offset_seconds + now.getTimezoneOffset() * 60) * 1000) : now);

// Turn the forecast into farm advice. Pure function: tested in tests/WeatherCard.test.js.
export function farmAdvisories(w, t, lang, now = nowAt(w)) {
  const out = [];
  const h = w.hourly;
  const start = h.time.findIndex((x) => new Date(x) >= now);
  const from = start < 0 ? 0 : start;
  const window = [];
  for (let i = from; i < Math.min(from + 24, h.time.length); i += 1) {
    const hour = new Date(h.time[i]).getHours();
    const ok = hour >= 6 && hour <= 18 && h.wind_speed_10m[i] < 15 && h.precipitation_probability[i] < 30 && (h.precipitation[i] || 0) === 0;
    if (ok) window.push(i);
    else if (window.length >= 3) break;
    else window.length = 0;
  }
  if (window.length >= 3) {
    out.push({ level: 'success', kind: 'spray', text: t('adv.spray', { when: `${dayName(h.time[window[0]].slice(0, 10), lang)} ${hourName(h.time[window[0]], lang)} – ${hourName(h.time[window[window.length - 1]], lang)}` }) });
  } else {
    out.push({ level: 'warning', kind: 'noSpray', text: t('adv.noSpray') });
  }
  const d = w.daily;
  const heavy = d.precipitation_sum.findIndex((mm) => mm >= 20);
  if (heavy >= 0) out.push({ level: 'error', kind: 'heavyRain', text: t('adv.heavyRain', { mm: Math.round(d.precipitation_sum[heavy]), day: dayName(d.time[heavy], lang) }) });
  if (d.precipitation_sum.reduce((a, b) => a + (b || 0), 0) < 2) out.push({ level: 'warning', kind: 'dry', text: t('adv.dry') });
  const hot = d.temperature_2m_max.findIndex((x) => x >= 40);
  if (hot >= 0) out.push({ level: 'error', kind: 'heat', text: t('adv.heat', { t: Math.round(d.temperature_2m_max[hot]), day: dayName(d.time[hot], lang) }) });
  const cold = d.temperature_2m_min.findIndex((x) => x <= 4);
  if (cold >= 0) out.push({ level: 'error', kind: 'frost', text: t('adv.frost', { t: Math.round(d.temperature_2m_min[cold]), day: dayName(d.time[cold], lang) }) });
  const c = w.current;
  if (c.relative_humidity_2m >= 85 && c.temperature_2m >= 20 && c.temperature_2m <= 32) out.push({ level: 'warning', kind: 'fungus', text: t('adv.fungus') });
  if (out.length === 1 && out[0].level === 'success') out.push({ level: 'info', kind: 'ok', text: t('adv.ok') });
  return out;
}

// A picture and a traffic-light colour for each piece of advice.
const ADVICE_LOOK = {
  spray: ['🧴', '#2e7d32'], noSpray: ['🚫', '#ef6c00'], heavyRain: ['⛈️', '#c62828'], dry: ['☀️', '#ef6c00'],
  heat: ['🌡️', '#c62828'], frost: ['🥶', '#1565c0'], fungus: ['🍄', '#ef6c00'], ok: ['✅', '#2e7d32'],
};
export function AdviceRow({ a, dense }) {
  const [icon, color] = ADVICE_LOOK[a.kind] || ['ℹ️', '#546e7a'];
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: dense ? 1 : 1.25, borderRadius: 1.5, borderLeft: '6px solid', borderColor: color,
      bgcolor: `color-mix(in srgb, ${color} 10%, transparent)` }}>
      <Box aria-hidden sx={{ fontSize: dense ? 22 : 28, lineHeight: 1, flexShrink: 0 }}>{icon}</Box>
      <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1 }}>{a.text}</Typography>
      <ReadAloud text={a.text} compact />
    </Box>
  );
}

// Today's weather as one spoken sentence.
export function weatherSay(w, t, lang, where) {
  const c = w.current;
  return [placeName(where, lang), `${Math.round(c.temperature_2m)}°`, codeText(c.weather_code, t),
    `${t('rain')} ${w.daily.precipitation_probability_max[0] ?? 0}%`, `${t('humidity')} ${c.relative_humidity_2m}%`].join(', ');
}

export async function fetchWeather({ place, district }) {
  const [lat, lon] = place ? [place.lat, place.lon] : COORDS[district] || COORDS.Ranchi;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=7`
    + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,is_day'
    + '&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  return res.json();
}

export const codeText = (code, t) => {
  const codes = t('codes');
  const keys = Object.keys(codes).map(Number).filter((k) => k <= code);
  return codes[keys.length ? Math.max(...keys) : 0];
};

const Stat = ({ icon, label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
    <Box sx={{ color: 'primary.light', display: 'flex', fontSize: 18 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>{value}</Typography>
    </Box>
  </Box>
);

const WeatherDashboard = () => {
  const { t, lang } = useCopy(WEATHER_COPY);
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const c = CHART[useAppearance().isDark ? 'dark' : 'light'];
  const [where, setWhere] = useState(savedPlace);
  const [w, setW] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setW(null);
    setError('');
    fetchWeather(where).then((data) => live && setW(data)).catch(() => live && setError(t('error')));
    return () => { live = false; };
  }, [where, t]);

  // A world place leaves the district alone: crop records and Kisaan AI still use it.
  const choose = (next) => { setWhere(next); savePreferences({ place: null, ...next }); };
  const advice = useMemo(() => (w ? farmAdvisories(w, t, lang) : []), [w, t, lang]);

  const week = w && {
    labels: w.daily.time.map((d) => dayName(d, lang)),
    datasets: [
      { type: 'bar', label: t('rainMm'), data: w.daily.precipitation_sum, backgroundColor: c.rain, yAxisID: 'rain' },
      { type: 'line', label: t('max'), data: w.daily.temperature_2m_max, borderColor: c.hot, backgroundColor: c.hot, tension: 0.3, yAxisID: 'temp' },
      { type: 'line', label: t('min'), data: w.daily.temperature_2m_min, borderColor: c.cold, backgroundColor: c.cold, tension: 0.3, yAxisID: 'temp' },
    ],
  };
  const start = w ? Math.max(0, w.hourly.time.findIndex((x) => new Date(x) >= nowAt(w))) : 0;
  const slice = (arr) => arr.slice(start, start + 48);
  const hours = w && {
    labels: slice(w.hourly.time).map((x) => hourName(x, lang)),
    datasets: [
      { label: t('temp'), data: slice(w.hourly.temperature_2m), borderColor: c.hot, pointRadius: 0, tension: 0.3, yAxisID: 'temp' },
      { label: t('rainChance'), data: slice(w.hourly.precipitation_probability), borderColor: c.rainLine, backgroundColor: c.rainFill, fill: true, pointRadius: 0, tension: 0.3, yAxisID: 'pct' },
    ],
  };
  const axis = { grid: { color: c.grid }, ticks: { color: c.text } };
  const base = {
    responsive: true, maintainAspectRatio: false, color: c.text, interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom', labels: { color: c.text, usePointStyle: true } } },
  };

  return (
    <Box>
      <ScreenHeader title={t('title')} art={<Sky />} action={<PlacePicker label={placeName(where, lang)} onChange={choose} />} />
      {error && <Alert severity="error">{error}</Alert>}
      {!w && !error && <Skeleton variant="rounded" height={260} />}
      {w && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={5}>
            <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
              <CardContent>
                <Typography variant="overline" color="text.secondary">{t('now')} · {placeName(where, lang)}</Typography>
                <Box display="flex" alignItems="baseline" gap={1.5}>
                  <Typography sx={{ fontSize: { xs: '3rem', sm: '3.5rem' }, fontWeight: 700, lineHeight: 1 }}>{Math.round(w.current.temperature_2m)}°</Typography>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{codeText(w.current.weather_code, t)}</Typography>
                    <Typography variant="body2" color="text.secondary">{t('feels', { n: Math.round(w.current.apparent_temperature) })}</Typography>
                  </Box>
                </Box>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6}><Stat icon={<FaTint />} label={t('humidity')} value={`${w.current.relative_humidity_2m}%`} /></Grid>
                  <Grid item xs={6}><Stat icon={<FaWind />} label={t('wind')} value={`${Math.round(w.current.wind_speed_10m)} km/h`} /></Grid>
                  <Grid item xs={6}><Stat icon={<FaCloudRain />} label={t('rain')} value={`${w.daily.precipitation_probability_max[0] ?? 0}% · ${w.daily.precipitation_sum[0]} mm`} /></Grid>
                  <Grid item xs={6}><Stat icon={<FaThermometerHalf />} label={`${t('min')} / ${t('max')}`} value={`${Math.round(w.daily.temperature_2m_min[0])}° / ${Math.round(w.daily.temperature_2m_max[0])}°`} /></Grid>
                  <Grid item xs={6}><Stat icon={<FaSun />} label={t('sunrise')} value={new Date(w.daily.sunrise[0]).toLocaleTimeString(locale(lang), { hour: 'numeric', minute: '2-digit' })} /></Grid>
                  <Grid item xs={6}><Stat icon={<FaMoon />} label={t('sunset')} value={new Date(w.daily.sunset[0]).toLocaleTimeString(locale(lang), { hour: 'numeric', minute: '2-digit' })} /></Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{t('advice')}</Typography>
                <Box display="flex" justifyContent="flex-end" mt={-4.5} mb={1}><ReadAloud text={[weatherSay(w, t, lang, where), ...advice.map((a) => a.text)]} /></Box>
                <Stack spacing={1}>
                  {advice.map((a) => <AdviceRow key={a.text} a={a} />)}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{t('week')}</Typography>
                <Box component="ul" display="flex" gap={1} sx={{ overflowX: 'auto', py: 1, px: 0, m: 0, listStyle: 'none', scrollSnapType: 'x mandatory' }}>
                  {w.daily.time.map((d, i) => {
                    const [Icon, color] = codeIcon(w.daily.weather_code[i]);
                    return (
                      <Box component="li" key={d} sx={{
                        flex: '0 0 78px', scrollSnapAlign: 'start', textAlign: 'center', py: 1.25, px: 0.5, borderRadius: 2,
                        border: '1px solid', borderColor: i === 0 ? 'primary.main' : 'divider', bgcolor: i === 0 ? 'tint.main' : 'transparent',
                      }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{i === 0 ? t('today') : weekday(d, lang)}</Typography>
                        <Typography variant="caption" color="text.secondary" display="block">{dayNum(d, lang)}</Typography>
                        <Box aria-hidden sx={{ color, fontSize: 24, my: 0.75, display: 'flex', justifyContent: 'center' }}><Icon /></Box>
                        <Typography sx={{ fontWeight: 700 }}>{Math.round(w.daily.temperature_2m_max[i])}°</Typography>
                        <Typography variant="body2" color="text.secondary">{Math.round(w.daily.temperature_2m_min[i])}°</Typography>
                        <Typography variant="caption" sx={{ color: 'info.main', fontWeight: 700 }}>{w.daily.precipitation_probability_max[i] ?? 0}%</Typography>
                      </Box>
                    );
                  })}
                </Box>
                <Box sx={{ height: { xs: 260, sm: 300 } }}>
                  <Bar data={week} options={{ ...base, scales: { temp: { ...axis, position: 'left' }, rain: { ...axis, position: 'right', grid: { drawOnChartArea: false }, beginAtZero: true }, x: { ...axis, ticks: { ...axis.ticks, maxRotation: isPhone ? 45 : 0 } } } }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{t('hourly')}</Typography>
                <Box sx={{ height: { xs: 260, sm: 352 } }}>
                  <Line data={hours} options={{ ...base, scales: { temp: { ...axis, position: 'left' }, pct: { ...axis, position: 'right', min: 0, max: 100, grid: { drawOnChartArea: false } }, x: { ...axis, ticks: { ...axis.ticks, maxTicksLimit: isPhone ? 6 : 12, maxRotation: 0 } } } }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>{t('source')}</Typography>
    </Box>
  );
};

export default WeatherDashboard;
