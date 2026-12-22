import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import React, { useEffect, useRef, useState } from 'react';
import {
  Box, Typography, IconButton, Tooltip, Alert, InputBase, Paper, Chip, Link, MenuItem, Select, Avatar, Stack,
  Drawer, List, ListItem, ListItemButton, ListItemText, Divider, Button,
} from '@mui/material';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import MicNoneRoundedIcon from '@mui/icons-material/MicNoneRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import { assistantApi } from '../services/api';
import { getPreferences, savePreferences } from '../services/preferences';
import { useCopy, DISTRICTS, pick, localeOf, districtName, aiLang } from '../i18n';
import LanguageButton from '../i18n/LanguageButton';
import { Helper } from '../ui/Illustrations';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ActionCard from './ActionCard';
import { languageOfText, useChatLanguage } from './chatLanguage';
import { useCanSpeak, useSpeech } from '../ui/ReadAloud';
import { SCHEMES, LOOK } from '../ecommerce/GovernmentSchemes';

const COPY = {
  en: {
    title: 'Kisaan AI',
    subtitle: 'Answers from farm guides, the web and live weather — with sources',
    hello: 'Namaste! What would you like to know?',
    helloSub: 'Ask about crops, pests, weather, schemes or prices. You can type or speak, in Hindi or English.',
    placeholder: 'Ask Kisaan AI…',
    newChat: 'New chat',
    pastChats: 'Past chats',
    noPastChats: 'No past chats yet. Your questions are kept for 90 days.',
    earlier: 'Earlier questions',
    deleteChat: 'Delete this chat',
    messages: '{n} questions',
    close: 'Close',
    historyError: 'Could not load your past chats. Check your connection and try again.',
    speak: 'Speak your question',
    stop: 'Stop',
    listen: 'Read aloud',
    translated: 'Translated automatically.', seeOriginal: 'See original', seeTranslation: 'See translation', translating: 'Translating…',
    notTranslated: 'Shown as written: it could not be translated safely.',
    copy: 'Copy answer',
    copied: 'Copied',
    send: 'Send',
    sources: 'Sources',
    allDistricts: 'Any district',
    working: ['Searching the farm guides…', 'Checking the web and weather…', 'Writing the answer…'],
    steps: { guides: 'Guides', web: 'Web', weather: 'Weather', farm: 'Your farm', community: 'Chaupal' }, farmSource: 'Your crops, stock and reports', communitySource: 'Kisaan Chaupal post', schemeLinks: 'Scheme details', followUps: 'You could also ask',
    disclaimer: 'Kisaan AI can make mistakes: check doses on the label. Your crops, stock and reports stay inside Ameer Kisaan. Only your question goes to Groq and Google AI, so do not type private details.',
    suggestions: [
      ['crop', 'When should I sow wheat in Jharkhand and which varieties are good?'],
      ['pest', 'Brown planthopper in my paddy — what should I do?'],
      ['weather', 'Is it safe to spray pesticide this week?'],
      ['scheme', 'How do I get a Farmer ID and crop relief (JRFRY)?'],
    ],
    micUnsupported: 'Voice input is not supported in this browser. Try Chrome.',
  },
  hi: {
    title: 'किसान AI',
    subtitle: 'खेती की गाइड, वेब और लाइव मौसम से जवाब — स्रोत के साथ',
    hello: 'नमस्ते! आप क्या जानना चाहते हैं?',
    helloSub: 'फसल, कीट, मौसम, योजना या भाव के बारे में पूछें। हिंदी या अंग्रेज़ी में लिखें या बोलें।',
    placeholder: 'किसान AI से पूछें…',
    newChat: 'नई बातचीत',
    pastChats: 'पिछली बातचीत',
    noPastChats: 'अभी कोई पिछली बातचीत नहीं है। आपके सवाल 90 दिन तक रखे जाते हैं।',
    earlier: 'पहले के सवाल',
    deleteChat: 'यह बातचीत मिटाएँ',
    messages: '{n} सवाल',
    close: 'बंद करें',
    historyError: 'पिछली बातचीत नहीं खुल पाई। इंटरनेट देखकर फिर कोशिश करें।',
    speak: 'बोलकर पूछें',
    stop: 'रोकें',
    listen: 'सुनें',
    translated: 'अपने आप किया गया अनुवाद।', seeOriginal: 'मूल देखें', seeTranslation: 'अनुवाद देखें', translating: 'अनुवाद हो रहा है…',
    notTranslated: 'जैसा लिखा था वैसा ही दिखाया गया: इसका भरोसेमंद अनुवाद नहीं हो सका।',
    copy: 'जवाब कॉपी करें',
    copied: 'कॉपी हो गया',
    send: 'भेजें',
    sources: 'स्रोत',
    allDistricts: 'कोई भी ज़िला',
    working: ['खेती गाइड में खोज रहे हैं…', 'वेब और मौसम देख रहे हैं…', 'जवाब लिख रहे हैं…'],
    steps: { guides: 'गाइड', web: 'वेब', weather: 'मौसम', farm: 'आपका खेत', community: 'चौपाल' }, farmSource: 'आपकी फसलें, भंडार और शिकायतें', communitySource: 'किसान चौपाल की पोस्ट', schemeLinks: 'योजना की पूरी जानकारी', followUps: 'आप यह भी पूछ सकते हैं',
    disclaimer: 'किसान AI से गलती हो सकती है: दवा की मात्रा लेबल पर जाँचें। आपकी फसलें, भंडार और शिकायतें अमीर किसान के अंदर ही रहती हैं। सिर्फ़ आपका सवाल Groq और Google AI को जाता है, इसलिए निजी जानकारी न लिखें।',
    suggestions: [
      ['crop', 'झारखंड में गेहूँ की बुवाई कब करें और कौन सी किस्म अच्छी है?'],
      ['pest', 'धान में भूरा माहू (ब्राउन प्लांटहॉपर) लगा है, क्या करें?'],
      ['weather', 'क्या इस हफ़्ते कीटनाशक छिड़कना ठीक रहेगा?'],
      ['scheme', 'किसान पहचान पत्र (Farmer ID) और फसल राहत योजना कैसे मिलेगी?'],
    ],
    micUnsupported: 'इस ब्राउज़र में बोलकर पूछने की सुविधा नहीं है। Chrome आज़माएँ।',
  },
};

const STEP_ICONS = { guides: MenuBookOutlinedIcon, web: PublicOutlinedIcon, weather: WbSunnyOutlinedIcon, farm: SpaOutlinedIcon, community: ForumOutlinedIcon };
const SUGGESTION_ICONS = { crop: SpaOutlinedIcon, pest: SpaOutlinedIcon, weather: WbSunnyOutlinedIcon, scheme: MenuBookOutlinedIcon };

// **bold**, "- " bullets and [n] citations, without rendering any HTML from the model.
function inline(text, sources, keyBase) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    const cite = part.match(/^\[(\d+)\]$/);
    if (cite) {
      const src = sources?.[Number(cite[1]) - 1];
      const label = <Box component="sup" sx={{ color: 'primary.main', fontWeight: 700, fontSize: '0.7em', px: 0.25 }}>{cite[1]}</Box>;
      return src?.url
        ? <Link key={key} href={src.url} target="_blank" rel="noopener noreferrer" underline="none" title={src.title}>{label}</Link>
        : <Tooltip key={key} title={src?.title || ''}>{label}</Tooltip>;
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export function RichText({ text, sources }) {
  const blocks = [];
  let bullets = [];
  const flush = (i) => {
    if (bullets.length) {
      blocks.push(<Box component="ul" key={`ul-${i}`} sx={{ pl: 2.5, my: 0.5, '& li': { mb: 0.5 } }}>{bullets}</Box>);
      bullets = [];
    }
  };
  (text || '').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    const bullet = line.match(/^([-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      bullets.push(<li key={i}>{inline(bullet[2], sources, i)}</li>);
      return;
    }
    flush(i);
    if (!line) return;
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    blocks.push(
      <Typography key={i} variant="body1" sx={{ my: 0.5, fontWeight: heading ? 700 : 400, lineHeight: 1.65 }}>
        {inline(heading ? heading[1] : line, sources, i)}
      </Typography>,
    );
  });
  flush('end');
  return <>{blocks}</>;
}

function speechRecognition() {
  return typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
}

function AnswerActions({ text, t }) {
  const [copied, setCopied] = useState(false);
  // The voice follows the text shown, so switching language mid-way carries on from the same line.
  const able = useCanSpeak(languageOfText(text));
  const [speaking, play] = useSpeech((text || '').split('\n').filter((x) => x.trim()), languageOfText(text));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked; nothing to do
    }
  };
  return (
    <Stack direction="row" spacing={0.5} sx={{ mt: 0.5, color: 'text.secondary' }}>
      {able && (
        <Tooltip title={t(speaking ? 'stop' : 'listen')}><IconButton size="small" onClick={play} aria-label={t(speaking ? 'stop' : 'listen')} aria-pressed={speaking}>{speaking ? <StopRoundedIcon fontSize="small" /> : <VolumeUpOutlinedIcon fontSize="small" />}</IconButton></Tooltip>
      )}
      <Tooltip title={copied ? t('copied') : t('copy')}><IconButton size="small" onClick={copy} aria-label={t('copy')}><ContentCopyOutlinedIcon fontSize="small" /></IconButton></Tooltip>
    </Stack>
  );
}

// Suggested next questions under the latest answer: one tap asks it.
function FollowUps({ items, onPick, t }) {
  if (!items?.length) return null;
  return (
    <Box sx={{ mt: 1.5 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>{t('followUps')}</Typography>
      <Stack spacing={0.75} sx={{ mt: 0.75 }}>
        {items.map((q) => (
          <Button key={q} onClick={() => onPick(q)} variant="outlined" endIcon={<ArrowForwardRoundedIcon />}
            sx={{ justifyContent: 'space-between', textAlign: 'left', borderRadius: 2, py: 1, px: 1.75, fontWeight: 600, lineHeight: 1.35, textTransform: 'none' }}>
            {q}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

function TranslationNote({ state, onToggle, t }) {
  if (state === 'same') return null;
  const text = { waiting: t('translating'), refused: t('notTranslated'), translated: t('translated') }[state];
  return (
    <Typography variant="caption" color="text.secondary" component="div" role="status">
      {text}{' '}
      {['translated', 'original'].includes(state) && (
        <Link component="button" type="button" variant="caption" onClick={onToggle}>{t(state === 'original' ? 'seeTranslation' : 'seeOriginal')}</Link>
      )}
    </Typography>
  );
}

function Steps({ steps, t }) {
  if (!steps?.length) return null;
  return (
    <Stack direction="row" spacing={0.75} sx={{ mb: 1, flexWrap: 'wrap', rowGap: 0.5 }}>
      {steps.map((s, i) => {
        const Icon = STEP_ICONS[s.tool] || PublicOutlinedIcon;
        return (
          <Chip key={i} size="small" variant="outlined" icon={<Icon sx={{ fontSize: 16 }} />}
            label={`${t(`steps.${s.tool}`)}${s.results ? ` · ${s.results}` : ''}`}
            sx={{ height: 24, fontSize: '0.72rem', borderColor: 'divider', color: 'text.secondary' }} />
        );
      })}
    </Stack>
  );
}

function Sources({ sources, t }) {
  if (!sources?.length) return null;
  return (
    <Box sx={{ mt: 1.5, pt: 1.25, borderTop: '1px dashed', borderColor: 'divider' }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>{t('sources')}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
        {sources.map((s, i) => {
          const Icon = STEP_ICONS[s.kind === 'guide' ? 'guides' : s.kind] || MenuBookOutlinedIcon;
          const chip = (
            <Chip size="small" icon={<Icon sx={{ fontSize: 15 }} />} label={`${i + 1}. ${s.kind === 'farm' ? t('farmSource') : s.kind === 'community' ? t('communitySource') : s.title}`}
              clickable={!!s.url} sx={{ maxWidth: 260, bgcolor: 'action.hover', fontSize: '0.75rem' }} />
          );
          return s.url
            ? <Link key={i} href={s.url} target="_blank" rel="noopener noreferrer" underline="none">{chip}</Link>
            : <React.Fragment key={i}>{chip}</React.Fragment>;
        })}
      </Box>
    </Box>
  );
}

// Scheme cards an answer talks about: one tap opens the full card on the Schemes screen.
function SchemeLinks({ keys, onOpen, t, lang }) {
  const found = (keys || []).map((k) => SCHEMES.find((s) => s.key === k)).filter(Boolean);
  if (!found.length || !onOpen) return null;
  return (
    <Box sx={{ mt: 1.5 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>{t('schemeLinks')}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.75 }}>
        {found.map((s) => {
          const [icon, headline] = LOOK[s.key] || ['📄', s.name];
          return (
            <Button key={s.key} variant="outlined" onClick={() => onOpen(s.key)} startIcon={<span aria-hidden>{icon}</span>}
              endIcon={<DescriptionOutlinedIcon fontSize="small" />} sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 700 }}>
              {pick(headline, lang)}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}

function Thinking({ t }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => Math.min(n + 1, t('working').length - 1)), 2200);
    return () => clearInterval(id);
  }, [t]);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary', py: 1 }} role="status">
      <Box sx={{
        display: 'flex', gap: 0.5,
        '& span': { width: 7, height: 7, borderRadius: '50%', bgcolor: 'primary.light', animation: 'akDot 1.2s infinite ease-in-out' },
        '& span:nth-of-type(2)': { animationDelay: '0.15s' }, '& span:nth-of-type(3)': { animationDelay: '0.3s' },
        '@keyframes akDot': { '0%, 80%, 100%': { opacity: 0.25, transform: 'scale(0.8)' }, '40%': { opacity: 1, transform: 'scale(1)' } },
      }}><span /><span /><span /></Box>
      <Typography variant="body2">{t('working')[i]}</Typography>
    </Box>
  );
}

// `initialQuestion` (from "Ask Kisaan AI" buttons elsewhere in the app) is asked once on open.
const KisaanAssistant = ({ initialQuestion, onOpenScheme, onOpen }) => {
  const { t, lang } = useCopy(COPY);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [district, setDistrict] = useState(() => getPreferences().district || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const recognizer = useRef(null);
  const endRef = useRef(null);
  const askedInitial = useRef(null);

  const [conversationId, setConversationId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chats, setChats] = useState(null);

  // Open a saved chat (without an id: the latest one) and continue it.
  // A slow reply must not replace a chat the farmer has opened, started or asked in meanwhile.
  const chatNow = useRef(0);
  const openChat = (id = null) => {
    chatNow.current += 1;
    const mine = chatNow.current;
    return assistantApi.history(id).then(({ items, conversationId: cid }) => {
      if (mine !== chatNow.current) return;
      setConversationId(cid || null);
      setMessages(items.slice().reverse().flatMap((i) => [
        { role: 'user', id: i.id, translations: i.translations, text: i.question },
        { role: 'assistant', id: i.id, translations: i.translations, text: i.answer, grounded: i.grounded, steps: i.steps || [], followUps: i.followUps || [],
          sources: (i.sources || []).map((s) => (typeof s === 'string' ? { title: s, kind: 'guide' } : s)) },
      ]));
    });
  };

  useEffect(() => {
    openChat().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadChats = () => assistantApi.conversations()
    .then(({ items }) => setChats(items))
    .catch(() => { setChats([]); setError(t('historyError')); });

  const showPastChats = () => {
    setDrawerOpen(true);
    loadChats();
  };

  const pickChat = (id) => {
    setDrawerOpen(false);
    setError('');
    openChat(id).catch(() => setError(t('historyError')));
  };

  const deleteChat = async (id) => {
    await assistantApi.clear(id).catch(() => {});
    if (id === conversationId) { setMessages([]); setConversationId(null); }
    loadChats();
  };

  // Follow the conversation; an empty chat stays at the top so the welcome is visible.
  useEffect(() => {
    if (messages.length || busy) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  const chooseDistrict = (value) => {
    setDistrict(value);
    savePreferences({ district: value });
  };

  const ask = async (q) => {
    const text = (q ?? question).trim();
    if (!text || busy) return;
    chatNow.current += 1;
    setMessages((m) => [...m, { role: 'user', text }]);
    setQuestion('');
    setBusy(true);
    setError('');
    try {
      const res = await assistantApi.ask(text, aiLang(lang), district || null, conversationId);
      if (res.conversationId) setConversationId(res.conversationId);
      setMessages((m) => [...m.slice(0, -1), { ...m[m.length - 1], id: res.messageId }, { role: 'assistant', id: res.messageId, text: res.answer, grounded: res.grounded, sources: res.sources, steps: res.steps, followUps: res.followUps || [], actions: res.actions || [], schemes: res.schemes || [] }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialQuestion && askedInitial.current !== initialQuestion) {
      askedInitial.current = initialQuestion;
      ask(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  // Starts a fresh chat; the old one stays under "Past chats".
  const newChat = () => {
    chatNow.current += 1;
    setMessages([]);
    setConversationId(null);
    setError('');
  };

  const toggleMic = () => {
    const SR = speechRecognition();
    if (!SR) { setError(t('micUnsupported')); return; }
    if (listening) { recognizer.current?.stop(); return; }
    const r = new SR();
    r.lang = localeOf(aiLang(lang));
    r.interimResults = true;
    r.onresult = (e) => setQuestion(Array.from(e.results).map((x) => x[0].transcript).join(' '));
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recognizer.current = r;
    setListening(true);
    r.start();
  };

  const empty = messages.length === 0;
  const chat = useChatLanguage(messages, aiLang(lang), busy);

  return (
    <Paper elevation={0} sx={{
      display: 'flex', flexDirection: 'column', height: { xs: 'calc(100dvh - 190px)', sm: 'min(78vh, 760px)' }, minHeight: 480,
      borderRadius: 2, border: '1px solid', borderColor: 'divider', overflow: 'hidden', bgcolor: 'background.paper',
    }}>
      {/* Header */}
      <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 1, display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.25 }, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, display: { xs: 'none', sm: 'flex' } }}><SpaOutlinedIcon fontSize="small" /></Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>{t('title')}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: { xs: 'none', sm: 'block' } }}>{t('subtitle')}</Typography>
        </Box>
        <Select size="small" value={district} displayEmpty onChange={(e) => chooseDistrict(e.target.value)}
          inputProps={{ 'aria-label': t('district') }} sx={{ fontSize: '0.8rem', maxWidth: { xs: 120, sm: 170 }, '& .MuiSelect-select': { py: 0.75 } }}>
          <MenuItem value="">{t('allDistricts')}</MenuItem>
          {DISTRICTS.map((d) => <MenuItem key={d.value} value={d.value}>{districtName(d.value, lang)}</MenuItem>)}
        </Select>
        {/* The top bar already switches language on phones. */}
        <LanguageButton compact size="small" sx={{ fontWeight: 700, minWidth: 0, display: { xs: 'none', sm: 'inline-flex' } }} />
        <Tooltip title={t('pastChats')}>
          <IconButton size="small" onClick={showPastChats} disabled={busy} aria-label={t('pastChats')}><HistoryRoundedIcon fontSize="small" /></IconButton>
        </Tooltip>
        <Tooltip title={t('newChat')}>
          <span><IconButton size="small" onClick={newChat} disabled={busy || empty} aria-label={t('newChat')}><AddCommentOutlinedIcon fontSize="small" /></IconButton></span>
        </Tooltip>
      </Box>

      {/* Conversation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: { xs: 1.5, sm: 3 }, py: 2 }} aria-live="polite">
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>
          {empty && (
            <Box sx={{ textAlign: 'center', pt: { xs: 3, sm: 6 }, pb: 2 }}>
              <Box aria-hidden sx={{ width: { xs: 110, sm: 132 }, mx: 'auto', mb: 1.5 }}><Helper /></Box>
              <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.3rem', sm: '1.6rem' } }}>{t('hello')}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 460, mx: 'auto' }}>{t('helloSub')}</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25, textAlign: 'left' }}>
                {t('suggestions').map(([kind, s]) => {
                  const Icon = SUGGESTION_ICONS[kind];
                  return (
                    <Paper key={s} variant="outlined" component="button" type="button" onClick={() => ask(s)}
                      sx={{ p: 1.5, display: 'flex', gap: 1.25, alignItems: 'flex-start', cursor: 'pointer', borderRadius: 2, bgcolor: 'background.paper',
                        font: 'inherit', textAlign: 'left', color: 'text.primary', transition: 'border-color .15s, background .15s',
                        '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' } }}>
                      <Icon sx={{ color: 'primary.main', mt: 0.25 }} fontSize="small" />
                      <Typography variant="body2">{s}</Typography>
                    </Paper>
                  );
                })}
              </Box>
            </Box>
          )}

          {messages.map((m) => ({ ...m, ...chat.view(m) })).map((m, i) => (m.role === 'user' ? (
            <Box key={i} sx={{ display: 'flex', justifyContent: 'flex-end', my: 1.5 }}>
              <Box sx={{ maxWidth: '85%', px: 2, py: 1.25, borderRadius: '18px 18px 4px 18px', bgcolor: 'primary.main', color: 'primary.contrastText', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                <Typography variant="body1">{m.text}</Typography>
              </Box>
            </Box>
          ) : (
            <Box key={i} sx={{ display: 'flex', gap: 1.25, my: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.light', width: 28, height: 28, mt: 0.5, display: { xs: 'none', sm: 'flex' } }}><SpaOutlinedIcon sx={{ fontSize: 16 }} /></Avatar>
              <Box sx={{ minWidth: 0, flexGrow: 1, overflowWrap: 'anywhere' }}>
                <Steps steps={m.steps} t={t} />
                <RichText text={m.text} sources={m.sources} />
                <TranslationNote state={m.state} onToggle={() => chat.toggleOriginal(m.id)} t={t} />
                <Sources sources={m.sources} t={t} />
                {(m.actions || []).map((a, k) => <ActionCard key={k} action={a} onOpen={onOpen} />)}
                <SchemeLinks keys={m.schemes} onOpen={onOpenScheme} t={t} lang={lang} />
                <AnswerActions text={m.text} t={t} />
                {i === messages.length - 1 && !busy && <FollowUps items={m.followUps} onPick={ask} t={t} />}
              </Box>
            </Box>
          )))}
          {busy && <Thinking t={t} />}
          <div ref={endRef} />
        </Box>
      </Box>

      {/* Composer */}
      <Box sx={{ px: { xs: 1.25, sm: 3 }, pb: 1.5, pt: 1, bgcolor: 'background.paper' }}>
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>
          {chat.problem && <Alert severity="info" sx={{ mb: 1 }} action={<Button size="small" onClick={chat.retry}>{t('retry')}</Button>}>{chat.problem}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError('')}>{error}</Alert>}
          <Paper component="form" elevation={0} onSubmit={(e) => { e.preventDefault(); ask(); }}
            sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.5, pl: 2, pr: 0.75, py: 0.75, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)', '&:focus-within': { borderColor: 'primary.main' } }}>
            <InputBase fullWidth multiline maxRows={5} placeholder={t('placeholder')} value={question}
              onChange={(e) => setQuestion(e.target.value)} inputProps={{ maxLength: 1000, 'aria-label': t('placeholder') }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }}
              sx={{ py: 0.75, fontSize: '1rem' }} />
            <Tooltip title={listening ? t('stop') : t('speak')}>
              <IconButton onClick={toggleMic} aria-label={listening ? t('stop') : t('speak')} color={listening ? 'error' : 'default'}>
                {listening ? <StopRoundedIcon /> : <MicNoneRoundedIcon />}
              </IconButton>
            </Tooltip>
            <IconButton type="submit" aria-label={t('send')} disabled={busy || !question.trim()}
              sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' }, '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled' } }}>
              <ArrowUpwardRoundedIcon />
            </IconButton>
          </Paper>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 0.75 }}>{t('disclaimer')}</Typography>
        </Box>
      </Box>
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '86vw', sm: 360 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, flexGrow: 1 }}>{t('pastChats')}</Typography>
          <IconButton size="small" onClick={() => setDrawerOpen(false)} aria-label={t('close')}><CloseRoundedIcon fontSize="small" /></IconButton>
        </Box>
        <Divider />
        {chats && chats.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>{t('noPastChats')}</Typography>
        )}
        <List dense aria-label={t('pastChats')}>
          {(chats || []).map((c) => (
            <ListItem key={c.id} disablePadding secondaryAction={(
              <IconButton edge="end" size="small" onClick={() => deleteChat(c.id)} aria-label={`${t('deleteChat')}: ${c.title}`}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            )}>
              <ListItemButton selected={c.id === conversationId} onClick={() => pickChat(c.id)}>
                <ListItemText
                  primary={c.id === 'earlier' ? t('earlier') : c.titles?.[aiLang(lang)] || c.title}
                  primaryTypographyProps={{ noWrap: true }}
                  secondary={[c.updatedAt ? new Date(c.updatedAt * 1000).toLocaleDateString(localeOf(lang)) : null,
                    t('messages', { n: c.count })].filter(Boolean).join(' · ')}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </Paper>
  );
};

export default KisaanAssistant;
