import React, { useState } from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import { LANGUAGES, languageOf, useCopy } from './index';

const COPY = { en: { change: 'Change language' }, hi: { change: 'भाषा बदलें' } };

// Two languages: one tap switches. More: a menu, each language in its own script.
export default function LanguageButton({ compact = false, languages = LANGUAGES, ...props }) {
  const { t, lang, setLang } = useCopy(COPY);
  const [anchor, setAnchor] = useState(null);
  const name = (l) => (compact && l.short) || l.label;
  if (languages.length === 2) {
    const other = languages.find((l) => l.code !== lang) || languages[0];
    return <Button {...props} onClick={() => setLang(other.code)} aria-label={`${t('change')}: ${other.label}`}>{name(other)}</Button>;
  }
  return (
    <>
      <Button {...props} onClick={(e) => setAnchor(e.currentTarget)} aria-haspopup="menu" aria-expanded={!!anchor}
        aria-label={`${t('change')}: ${languageOf(lang).label}`}>{name(languageOf(lang))}</Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {languages.map((l) => (
          <MenuItem key={l.code} lang={l.code} selected={l.code === lang} onClick={() => { setAnchor(null); setLang(l.code); }}>{l.label}</MenuItem>
        ))}
      </Menu>
    </>
  );
}
