import React from 'react';
import { Box, Typography } from '@mui/material';
import { localeOf, pick, baseLang } from '../i18n';

// Picture-first building blocks: a big icon and a big number say more than a sentence.

// One fact: round icon, large value, small label. `tone` is any CSS colour.
export function Fact({ icon, value, label, tone = 'var(--mui-palette-primary-main)' }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <Box aria-hidden sx={{
        width: 44, height: 44, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 20,
        color: tone, bgcolor: `color-mix(in srgb, ${tone} 14%, transparent)`,
      }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>{value}</Typography>
        {label && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>{label}</Typography>}
      </Box>
    </Box>
  );
}

export const FactGrid = ({ children, cols = 2 }) => (
  <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: `repeat(${Math.min(cols, 2)}, minmax(0, 1fr))`, sm: `repeat(${cols}, minmax(0, 1fr))` } }}>
    {children}
  </Box>
);

const MONTHS = {
  en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
};
const MONTH_NAMES = (lang) => Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString(localeOf(lang), { month: 'long' }));

// Twelve boxes for the year: green = sow, gold = harvest, outlined = this month.
export function MonthStrip({ sow = [], harvest = [], lang, labels }) {
  const now = new Date().getMonth() + 1;
  const names = MONTH_NAMES(lang);
  const describe = (m) => [names[m - 1], sow.includes(m) && labels.sow, harvest.includes(m) && labels.harvest].filter(Boolean).join(': ');
  return (
    <Box>
      <Box role="img" aria-label={`${labels.sow}: ${sow.map((m) => names[m - 1]).join(', ')}. ${labels.harvest}: ${harvest.map((m) => names[m - 1]).join(', ')}`}
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '3px' }}>
        {pick(MONTHS, lang).map((m, i) => {
          const n = i + 1;
          const isSow = sow.includes(n);
          const isHarvest = harvest.includes(n);
          return (
            <Box key={n} title={describe(n)} sx={{
              height: 34, borderRadius: 1, display: 'grid', placeItems: 'center', fontSize: baseLang(lang) === 'hi' ? '0.58rem' : '0.72rem', fontWeight: 700,
              bgcolor: isSow ? 'primary.main' : isHarvest ? 'secondary.main' : 'action.hover',
              color: isSow ? 'primary.contrastText' : isHarvest ? 'secondary.contrastText' : 'text.secondary',
              outline: n === now ? '2px solid' : 'none', outlineColor: 'text.primary', outlineOffset: 1,
            }}>{m}</Box>
          );
        })}
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mt: 0.75, fontSize: '0.8rem', color: 'text.secondary', flexWrap: 'wrap' }}>
        <Legend color="primary.main" text={labels.sow} />
        <Legend color="secondary.main" text={labels.harvest} />
        <Legend outline text={labels.now} />
      </Box>
    </Box>
  );
}

const Legend = ({ color, outline, text }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
    <Box aria-hidden sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: color || 'transparent', border: outline ? '2px solid' : 0, borderColor: 'text.primary' }} />
    {text}
  </Box>
);

// A row of dots (1–3) for "how much": seed, water, risk. Easier than numbers for some readers.
export function Level({ n, max = 3, color = 'primary.main', label }) {
  return (
    <Box role="img" aria-label={label} sx={{ display: 'inline-flex', gap: 0.5 }}>
      {Array.from({ length: max }, (_, i) => (
        <Box key={i} sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: i < n ? color : 'action.disabledBackground' }} />
      ))}
    </Box>
  );
}
