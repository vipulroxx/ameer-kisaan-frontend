import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Card, CardActionArea, Skeleton, Stack, ButtonBase } from '@mui/material';
import {
  FaSeedling, FaLeaf, FaBug, FaLandmark, FaWarehouse, FaComments, FaChevronRight, FaPhoneAlt, FaRobot, FaTint, FaCloudRain,
} from 'react-icons/fa';
import { fetchWeather, farmAdvisories, codeText, WEATHER_COPY, weatherSay } from './WeatherCard';
import ReadAloud from '../ui/ReadAloud';
import { getPreferences } from '../services/preferences';
import { useCopy, districtName } from '../i18n';
import { adminApi } from '../services/api';

const COPY = {
  en: {
    morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
    report: 'Daily report ready: {d}', reportSub: '{u} users · {q} AI questions · {a} things need attention', reportOk: '{u} users · {q} AI questions · nothing needs attention',
    weatherCta: 'Full forecast', ask: 'Ask Kisaan AI anything…', askSub: 'Crops, pests, weather, schemes. Type or speak.',
    quick: 'What would you like to do?', help: 'Need to talk to someone?', kcc: 'Kisan Call Centre · free',
    actions: {
      crops: ['My crops', 'Track each stage'], recommendations: ['Which crop to grow', 'Advice for your field'],
      issues: ['Report a problem', 'Pests, disease, damage'], schemes: ['Government schemes', 'Money and support'],
      inventory: ['My stock', 'Produce, seed, fertiliser'], forum: ['Chaupal', 'Ask other farmers'],
    },
  },
  hi: {
    morning: 'सुप्रभात', afternoon: 'नमस्ते', evening: 'शुभ संध्या',
    report: 'दैनिक रिपोर्ट तैयार: {d}', reportSub: '{u} उपयोगकर्ता · {q} AI सवाल · {a} बातों पर ध्यान दें', reportOk: '{u} उपयोगकर्ता · {q} AI सवाल · सब ठीक',
    weatherCta: 'पूरा मौसम', ask: 'किसान AI से कुछ भी पूछें…', askSub: 'फसल, कीट, मौसम, योजना। लिखें या बोलें।',
    quick: 'आज क्या करना है?', help: 'किसी से बात करनी है?', kcc: 'किसान कॉल सेंटर · मुफ़्त',
    actions: {
      crops: ['मेरी फसलें', 'हर चरण दर्ज करें'], recommendations: ['कौन सी फसल लगाएँ', 'आपके खेत के लिए सलाह'],
      issues: ['समस्या बताएँ', 'कीट, रोग, नुकसान'], schemes: ['सरकारी योजनाएँ', 'पैसा और सहायता'],
      inventory: ['मेरा भंडार', 'उपज, बीज, खाद'], forum: ['किसान चौपाल', 'दूसरे किसानों से पूछें'],
    },
  },
};

const ACTIONS = [
  { key: 'crops', icon: FaLeaf, tone: '#2e7d32' },
  { key: 'recommendations', icon: FaSeedling, tone: '#558b2f' },
  { key: 'issues', icon: FaBug, tone: '#c62828' },
  { key: 'schemes', icon: FaLandmark, tone: '#a8760c' },
  { key: 'inventory', icon: FaWarehouse, tone: '#6d4c41' },
  { key: 'forum', icon: FaComments, tone: '#0b6aa2' },
];

// Sky colours for the weather card, by WMO weather code and day/night.
function sky(code, isDay) {
  if (!isDay) return 'linear-gradient(150deg, #1b2a4a 0%, #2c3e66 55%, #49598a 100%)';
  if (code >= 51) return 'linear-gradient(150deg, #29506b 0%, #3f6f8f 55%, #6f97ad 100%)';
  if (code >= 2) return 'linear-gradient(150deg, #3d6a8a 0%, #6c95b2 55%, #a9c3d3 100%)';
  return 'linear-gradient(150deg, #1f6fb2 0%, #3b93d1 50%, #f2b84b 135%)';
}

function greeting(t, now = new Date()) {
  const h = now.getHours();
  if (h < 12) return t('morning');
  if (h < 17) return t('afternoon');
  return t('evening');
}

function WeatherSummary({ onOpen }) {
  const { t, lang } = useCopy(WEATHER_COPY);
  const today = useCopy(COPY).t;
  const district = getPreferences().district || 'Ranchi';
  const [w, setW] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetchWeather(district).then((d) => live && setW(d)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [district]);

  const advice = useMemo(() => (w ? farmAdvisories(w, t, lang)[0] : null), [w, t, lang]);
  if (failed) return null;
  if (!w) return <Skeleton variant="rounded" height={176} sx={{ borderRadius: 2 }} />;

  return (
    <Card sx={{ border: 0, color: '#fff', background: sky(w.current.weather_code, w.current.is_day), borderRadius: 2, position: 'relative' }}>
      <ReadAloud compact text={[weatherSay(w, t, lang, district), advice?.text]}
        sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1, bgcolor: 'rgba(255,255,255,0.22)', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.32)' } }} />
      <CardActionArea onClick={onOpen} sx={{ p: { xs: 2.25, sm: 3 } }} aria-label={`${today('weatherCta')}: ${districtName(district, lang)}`}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 600 }}>{districtName(district, lang)}</Typography>
        </Box>
        <Box display="flex" alignItems="flex-end" justifyContent="space-between" gap={2}>
          <Box>
            <Typography sx={{ fontSize: { xs: '3.25rem', sm: '3.75rem' }, fontWeight: 700, lineHeight: 1 }}>
              {Math.round(w.current.temperature_2m)}°
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{codeText(w.current.weather_code, t)}</Typography>
          </Box>
          <Stack spacing={0.5} sx={{ textAlign: 'right', fontSize: '0.95rem' }}>
            <Box display="flex" alignItems="center" gap={0.75} justifyContent="flex-end">
              <FaCloudRain aria-hidden /> {w.daily.precipitation_probability_max[0] ?? 0}%
            </Box>
            <Box display="flex" alignItems="center" gap={0.75} justifyContent="flex-end">
              <FaTint aria-hidden /> {w.current.relative_humidity_2m}%
            </Box>
            <Box>{Math.round(w.daily.temperature_2m_min[0])}° / {Math.round(w.daily.temperature_2m_max[0])}°</Box>
          </Stack>
        </Box>
        {advice && (
          <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.22)', backdropFilter: 'blur(6px)' }}>
            <Typography variant="body2" sx={{ color: '#fff' }}>{advice.text}</Typography>
          </Box>
        )}
        <Box display="flex" alignItems="center" gap={0.75} mt={1.5} sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {today('weatherCta')} <FaChevronRight aria-hidden size={12} />
        </Box>
      </CardActionArea>
    </Card>
  );
}

// The home screen after sign-in: today's weather, one tap to Kisaan AI, and big tiles for everything else.
// Admins only: the latest saved daily report (the server saves one every day by itself).
function ReportReady({ onOpen, t }) {
  const [last, setLast] = useState(null);
  useEffect(() => {
    let live = true;
    adminApi.insightsHistory().then((h) => { if (live) setLast((h.items || []).slice(-1)[0] || null); }).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!last) return null;
  const vars = { d: last.day, u: last.users ?? 0, q: last.aiQuestions ?? 0, a: last.alertCount ?? 0 };
  return (
    <ButtonBase onClick={onOpen} focusRipple sx={{
      display: 'block', textAlign: 'left', p: 2, borderRadius: 2, border: '1px solid',
      borderColor: last.highAlerts ? 'warning.main' : 'divider', bgcolor: 'background.paper',
    }}>
      <Typography sx={{ fontWeight: 800 }}>📊 {t('report', vars)}</Typography>
      <Typography variant="body2" color="text.secondary">{t(vars.a ? 'reportSub' : 'reportOk', vars)}</Typography>
    </ButtonBase>
  );
}

export default function TodayScreen({ user, onGo }) {
  const { t } = useCopy(COPY);
  const first = (user?.username || '').trim().split(/\s+/)[0];

  return (
    <Stack spacing={{ xs: 2.5, sm: 3 }} sx={{ maxWidth: 880, mx: 'auto' }}>
      <Box>
        <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
          {greeting(t)}{first ? `, ${first}` : ''}
        </Typography>
      </Box>

      {user?.role === 'admin' && <ReportReady onOpen={() => onGo('admin')} t={t} />}

      <WeatherSummary onOpen={() => onGo('weather')} />

      <ButtonBase onClick={() => onGo('assistant')} focusRipple
        sx={{
          display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: 2, textAlign: 'left', justifyContent: 'flex-start',
          bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
          boxShadow: '0 8px 24px -14px rgba(16,32,20,0.35)',
        }}>
        <Box aria-hidden sx={{
          width: 52, height: 52, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 22,
          background: 'linear-gradient(135deg, #2e7044 0%, #1f5130 60%, #e3a51f 160%)',
        }}><FaRobot /></Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>{t('ask')}</Typography>
          <Typography variant="body2" color="text.secondary">{t('askSub')}</Typography>
        </Box>
      </ButtonBase>

      <Box>
        <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>{t('quick')}</Typography>
        <Box sx={{ display: 'grid', gap: { xs: 1.25, sm: 2 }, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
          {ACTIONS.map(({ key, icon: Icon, tone }) => {
            const [title, sub] = t(`actions.${key}`);
            return (
              <Card key={key} sx={{ borderRadius: 2 }}>
                <CardActionArea onClick={() => onGo(key)} sx={{ p: { xs: 1.75, sm: 2.25 }, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.25 }}>
                  <Box aria-hidden sx={{
                    width: 48, height: 48, borderRadius: 2, display: 'grid', placeItems: 'center', fontSize: 22, color: '#fff',
                    background: `linear-gradient(135deg, ${tone}cc, ${tone})`, boxShadow: `0 6px 16px -8px ${tone}`,
                  }}><Icon /></Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>{sub}</Typography>
                  </Box>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      </Box>

      <Card sx={{ borderRadius: 2 }}>
        <CardActionArea component="a" href="tel:18001801551" sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'flex-start' }}>
          <Box aria-hidden sx={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'tint.main', color: 'primary.main' }}>
            <FaPhoneAlt />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700 }}>{t('help')}</Typography>
            <Typography variant="body2" color="text.secondary">{t('kcc')}: 1800-180-1551</Typography>
          </Box>
        </CardActionArea>
      </Card>
    </Stack>
  );
}
