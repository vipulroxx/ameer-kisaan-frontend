import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@mui/material';
import MicNoneRoundedIcon from '@mui/icons-material/MicNoneRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import { useLang } from '../i18n';

const SR = () => (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) || null;
const LABEL = { en: { speak: 'Speak instead of typing', stop: 'Stop' }, hi: { speak: 'लिखने की जगह बोलें', stop: 'रोकें' } };

// Dictation for any text box: farmers who cannot type can say it. Adds to what is already written.
export default function MicButton({ value, onChange, sx }) {
  const { lang } = useLang();
  const [on, setOn] = useState(false);
  const rec = useRef(null);
  useEffect(() => () => rec.current?.stop(), []);
  const Recognition = SR();
  if (!Recognition) return null;
  const l = LABEL[lang] || LABEL.en;
  const toggle = () => {
    if (on) { rec.current?.stop(); return; }
    const base = value ? `${value.trim()} ` : '';
    const r = new Recognition();
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.interimResults = true;
    r.onresult = (e) => onChange(base + Array.from(e.results).map((x) => x[0].transcript).join(' '));
    r.onend = () => setOn(false);
    r.onerror = () => setOn(false);
    rec.current = r;
    setOn(true);
    r.start();
  };
  return (
    <Button onClick={toggle} aria-pressed={on} variant={on ? 'contained' : 'outlined'} color={on ? 'error' : 'primary'}
      startIcon={on ? <StopRoundedIcon /> : <MicNoneRoundedIcon />} sx={{ borderRadius: 999, ...sx }}>
      {on ? l.stop : l.speak}
    </Button>
  );
}
