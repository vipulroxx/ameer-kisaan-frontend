import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { videoLang, LANGUAGES, useCopy } from '../i18n';
import { sameSentence } from './sync';
import { hasTutorial, markTutorialSeen, tutorialSeen } from './tutorials';

const COPY = {
  en: {
    title: 'How to use: {screen}', profile: 'My profile', settings: 'Settings',
    must: 'A short video shows how this page works. You can skip it.',
    replay: 'You can watch this again any time from the video button at the top.',
    go: 'Start using this page', skip: 'Skip video', later: 'Continue, watch later', play: 'Play video', video: 'Video guide: {screen}',
    trouble: 'The video is not loading. You can use the page now; the video will be shown next time.',
  },
  hi: {
    title: 'कैसे इस्तेमाल करें: {screen}', profile: 'मेरी प्रोफ़ाइल', settings: 'सेटिंग्स',
    must: 'यह छोटा वीडियो बताता है कि यह पेज कैसे चलता है। चाहें तो इसे छोड़ सकते हैं।',
    replay: 'ऊपर वीडियो बटन से इसे कभी भी दोबारा देख सकते हैं।',
    go: 'यह पेज इस्तेमाल करें', skip: 'वीडियो छोड़ें', later: 'आगे बढ़ें, बाद में देखें', play: 'वीडियो चलाएँ', video: 'वीडियो गाइड: {screen}',
    trouble: 'वीडियो नहीं खुल रहा। अभी पेज इस्तेमाल करें; वीडियो अगली बार दिखेगा।',
  },
};

const VIDEO_LANGUAGES = LANGUAGES.filter((l) => l.video); // only these are recorded
const STUCK_MS = 12000;

// The guide for one screen. It opens by itself once and can always be skipped. A video that fails
// or stalls is offered again next time, because the person never got the chance to see it.
function TutorialDialog({ view, required, onDone, onLater }) {
  const { t, lang, setLang } = useCopy(COPY);
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [video, setVideo] = useState(null); // the dialog adds the <video> after the first render
  const [status, setStatus] = useState('loading'); // loading | playing | paused | blocked | ended | error
  const [stuck, setStuck] = useState(false);
  const [finished, setFinished] = useState(false);
  const screen = ['profile', 'settings'].includes(view) ? t(view) : t(`tabs.${view}`);
  const src = `${process.env.PUBLIC_URL}/videos/tutorials/${view}-${videoLang(lang)}`;

  const play = useCallback(() => {
    setStatus('loading');
    // Browsers may refuse to start sound without a tap; then the big play button is shown.
    video?.play?.()?.catch((e) => { if (e?.name === 'NotAllowedError') setStatus('blocked'); });
  }, [video]);
  // Another language: carry on from the start of the sentence that was playing (paused stays paused).
  const at = useRef({ lang: videoLang(lang), time: 0 }); // where the person is, in which recording
  const resume = () => {
    const to = videoLang(lang);
    const time = sameSentence(view, at.current.lang, to, at.current.time);
    at.current = { lang: to, time };
    if (video && time > 0) video.currentTime = time;
  };
  const paused = useRef(false);
  paused.current = status === 'paused';
  useEffect(() => {
    setStuck(false);
    if (!paused.current) play();
  }, [src, play]);
  useEffect(() => {
    if (status !== 'loading') return undefined;
    const id = setTimeout(() => setStuck(true), STUCK_MS);
    return () => clearTimeout(id);
  }, [status]);

  const first = required && !finished;
  const canPutOff = first && (stuck || status === 'error');

  return (
    <Dialog open fullScreen={phone} maxWidth="xs" fullWidth onClose={canPutOff ? onLater : onDone} aria-labelledby="tutorial-title">
      <DialogTitle id="tutorial-title" component="h2" sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.25, px: 2, fontSize: '1.1rem', fontWeight: 700 }}>
        <Box component="span" sx={{ flexGrow: 1, minWidth: 0 }}>{t('title', { screen })}</Box>
        <ToggleButtonGroup exclusive size="small" value={videoLang(lang)} aria-label={t('language')} onChange={(e, v) => v && setLang(v)}>
          {VIDEO_LANGUAGES.map((l) => <ToggleButton key={l.code} value={l.code} sx={{ px: 1.25, py: 0.5, textTransform: 'none' }}>{l.label}</ToggleButton>)}
        </ToggleButtonGroup>
      </DialogTitle>
      <DialogContent sx={{ p: 0, bgcolor: '#0d2114', display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden', minHeight: 200 }}>
        <Box
          component="video" ref={setVideo} src={`${src}.mp4`} poster={`${src}.jpg`} aria-label={t('video', { screen })}
          controls controlsList="nodownload" playsInline preload="auto"
          onLoadedMetadata={resume}
          onTimeUpdate={(e) => { if (at.current.lang === videoLang(lang)) at.current.time = e.currentTarget.currentTime; }}
          onPlaying={() => { setStatus('playing'); setStuck(false); }}
          onWaiting={() => setStatus('loading')}
          onPause={() => setStatus((s) => (s === 'playing' ? 'paused' : s))}
          onEnded={() => { at.current.time = 0; setStatus('ended'); setFinished(true); }}
          onError={() => setStatus('error')}
          sx={{ display: 'block', width: '100%', height: { xs: 'calc(100dvh - 190px)', sm: 'min(calc(100dvh - 260px), 660px)' }, objectFit: 'contain' }}
        />
        {status === 'blocked' && (
          <ButtonBase onClick={play} aria-label={t('play')} focusRipple sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.35)' }}>
            <Box aria-hidden sx={{ width: 96, height: 96, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#e3a51f', color: '#17231a' }}>
              <PlayArrowRoundedIcon sx={{ fontSize: 64 }} />
            </Box>
          </ButtonBase>
        )}
      </DialogContent>
      <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 2, py: 1.5 }}>
        <Typography variant="body2" role="status" color="text.secondary" sx={{ textAlign: 'center' }}>
          {canPutOff ? t('trouble') : first ? t('must') : t('replay')}
        </Typography>
        {canPutOff
          ? <Button fullWidth variant="outlined" onClick={onLater}>{t('later')}</Button>
          : <Button fullWidth variant="contained" onClick={onDone} sx={{ m: '0 !important' }}>{t(first ? 'skip' : 'go')}</Button>}
      </DialogActions>
    </Dialog>
  );
}

// Opens the guide on the first visit to a screen, or when `replay` is set (video button in the top bar).
// Guests (no userId) only see it when they ask for it.
export default function TutorialGate({ view, userId, replay, onReplayEnd }) {
  const [closed, setClosed] = useState(() => !userId || tutorialSeen(userId, view));
  if (!hasTutorial(view) || (closed && !replay)) return null;
  const close = () => { setClosed(true); onReplayEnd?.(); };
  return (
    <TutorialDialog view={view} required={!closed} onLater={close}
      onDone={() => { if (userId) markTutorialSeen(userId, view); close(); }} />
  );
}
