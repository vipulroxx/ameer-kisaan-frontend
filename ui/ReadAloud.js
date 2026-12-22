import React, { useEffect, useState } from 'react';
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

let current = null;
export function speak(text, lang, onEnd) {
  const s = synth();
  if (!s || !canSpeak()) return;
  s.cancel();
  const u = new window.SpeechSynthesisUtterance(baseLang(lang) === 'hi' ? clean(text) : clean(text).replace(/ से (\d)/g, ' to $1'));
  u.lang = localeOf(lang);
  const voice = voiceFor(lang);
  if (voice) u.voice = voice;
  u.rate = 0.92;
  u.onend = () => { if (current === u) current = null; onEnd?.(); };
  u.onerror = u.onend;
  current = u;
  s.speak(u);
}
export const stopSpeaking = () => { current = null; synth()?.cancel(); };

const LABEL = { en: { listen: 'Listen', stop: 'Stop' }, hi: { listen: 'सुनें', stop: 'रोकें' } };

// `text` may be a string or an array of sentences. `compact` shows only the icon.
export default function ReadAloud({ text, compact = false, size = 'small', sx }) {
  const { lang } = useLang();
  const [on, setOn] = useState(false);
  useEffect(() => () => { if (on) stopSpeaking(); }, [on]);
  if (!canSpeakLang(lang)) return null;
  const words = Array.isArray(text) ? text.filter(Boolean).join('। ') : text;
  const l = pick(LABEL, lang);
  const toggle = (e) => {
    e.stopPropagation();
    if (on) { stopSpeaking(); setOn(false); return; }
    setOn(true);
    speak(words, lang, () => setOn(false));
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
