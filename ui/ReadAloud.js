import React, { useEffect, useRef, useState } from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import { baseLang, useLang, localeOf, pick, languageOf } from '../i18n';

// Read text aloud with the phone's own voice (free, works offline on most Android phones).
// Many farmers read little or no Hindi text, so every information card gets a "सुनें" button.
const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : null);
export const canSpeak = () => !!synth() && typeof window.SpeechSynthesisUtterance === 'function';

const clean = (s) => String(s || '')
  .replace(/\[\d+\]|\*\*|#+/g, '')
  .replace(/(\d)\s*[–-]\s*(\d)/g, '$1 से $2') // "4–10" reads better as "4 से 10" in Hindi
  .replace(/₹\s?/g, '₹ ');

const voiceFor = (lang) => synth()?.getVoices?.().find((v) => v.lang?.toLowerCase().startsWith(lang === 'en' ? 'en-in' : lang));
// Another language's voice would read the words wrongly, so a pack language needs a voice of its own.
export const canSpeakLang = (lang) => canSpeak() && (!languageOf(lang).fallback || !!voiceFor(lang));

// The same, for a component: phones load their voices a moment after the page opens.
export function useCanSpeak(lang) {
  const [, again] = useState(0);
  useEffect(() => {
    const s = synth();
    const heard = () => again((n) => n + 1);
    s?.addEventListener?.('voiceschanged', heard);
    return () => s?.removeEventListener?.('voiceschanged', heard);
  }, []);
  return canSpeakLang(lang);
}

let current = null;
// Speaks line by line, so a change of language can carry on from the same line.
export function speak(lines, lang, { from = 0, onLine, onEnd } = {}) {
  const s = synth();
  if (!s || !canSpeak()) return;
  s.cancel();
  const run = {};
  current = run;
  const next = (i) => {
    if (current !== run) return;
    if (i >= lines.length) { current = null; onEnd?.(); return; }
    onLine?.(i);
    const text = clean(lines[i]);
    const u = new window.SpeechSynthesisUtterance(baseLang(lang) === 'hi' ? text : text.replace(/ से (\d)/g, ' to $1'));
    u.lang = localeOf(lang);
    const voice = voiceFor(lang);
    if (voice) u.voice = voice;
    u.rate = 0.92;
    u.onend = () => next(i + 1);
    u.onerror = () => { if (current === run) { current = null; onEnd?.(); } };
    s.speak(u);
  };
  next(Math.min(from, lines.length - 1));
}
export const stopSpeaking = () => { current = null; synth()?.cancel(); };

// Play/stop for some lines. If they change while playing (another language), it goes on from the same line.
export function useSpeech(lines, lang) {
  const [on, setOn] = useState(false);
  const at = useRef(0);
  const key = `${lang}\n${lines.join('\n')}`;
  const start = (from) => speak(lines, lang, { from, onLine: (i) => { at.current = i; }, onEnd: () => setOn(false) });
  useEffect(() => {
    if (!on) return undefined;
    start(at.current);
    return stopSpeaking;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, key]);
  return [on, () => { at.current = 0; setOn(!on); }];
}

const LABEL = { en: { listen: 'Listen', stop: 'Stop' }, hi: { listen: 'सुनें', stop: 'रोकें' } };

// `text` may be a string or an array of sentences. `compact` shows only the icon.
export default function ReadAloud({ text, compact = false, size = 'small', sx }) {
  const { lang } = useLang();
  const able = useCanSpeak(lang);
  const [on, play] = useSpeech([].concat(text).filter(Boolean), lang);
  if (!able) return null;
  const l = pick(LABEL, lang);
  const toggle = (e) => {
    e.stopPropagation();
    play();
  };
  const Icon = on ? StopRoundedIcon : VolumeUpRoundedIcon;
  if (compact) {
    return (
      <Tooltip title={on ? l.stop : l.listen}>
        <IconButton onClick={toggle} aria-label={on ? l.stop : l.listen} aria-pressed={on} size={size}
          sx={{ bgcolor: 'tint.main', color: 'primary.main', '&:hover': { bgcolor: 'tint.main' }, ...sx }}><Icon /></IconButton>
      </Tooltip>
    );
  }
  return (
    <Button onClick={toggle} aria-pressed={on} size={size} startIcon={<Icon />} variant={on ? 'contained' : 'outlined'}
      sx={{ borderRadius: 999, flexShrink: 0, ...sx }}>{on ? l.stop : l.listen}</Button>
  );
}
