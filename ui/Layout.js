import React from 'react';
import { Box, Typography } from '@mui/material';

// Shared layout tokens, so every screen lines up the same way (see the spacing notes in src/theme.js).

// A plain surface for forms and lists that are not already cards.
export const panelSx = {
  bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'divider', p: { xs: 2.5, sm: 3 },
};

// Vertical gap between the sections of a screen.
export const SECTION_GAP = 3;

// A section heading with an optional action on the right.
export function SectionTitle({ children, action, id, sx }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, ...sx }}>
      <Typography id={id} variant="h6" component="h2" sx={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.3 }}>{children}</Typography>
      {action}
    </Box>
  );
}
