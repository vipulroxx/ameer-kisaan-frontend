import React from 'react';
import { Box, Typography } from '@mui/material';
import ReadAloud from './ReadAloud';

// The top of every screen: a big plain title, one line saying what the screen is for,
// an illustration on the right, and room for the screen's main action.
// `speak` is what the listen button reads (defaults to the title and subtitle); it can be longer than what is shown.
export default function ScreenHeader({ title, subtitle, speak, art, action, id }) {
  return (
    <Box component="header" sx={{
      position: 'relative', overflow: 'hidden', mb: 3, px: { xs: 2.5, sm: 3 }, py: { xs: 2.5, sm: 3 },
      borderRadius: 2, border: '1px solid', borderColor: 'divider',
      background: 'linear-gradient(120deg, var(--mui-palette-tint-main) 0%, var(--mui-palette-background-paper) 70%)',
      display: 'flex', alignItems: 'center', gap: 2,
    }}>
      <Box sx={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography id={id} variant="h5" component="h1" sx={{ fontSize: { xs: '1.35rem', sm: '1.6rem' } }}>{title}</Typography>
          {(speak || subtitle) && <ReadAloud compact text={speak || [title, subtitle]} />}
        </Box>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 560 }}>{subtitle}</Typography>}
        {action && <Box sx={{ mt: 1.75, display: 'flex', flexWrap: 'wrap', gap: 1 }}>{action}</Box>}
      </Box>
      {art && <Box aria-hidden sx={{ width: { xs: 88, sm: 132 }, flexShrink: 0, alignSelf: 'flex-end', mb: -1 }}>{art}</Box>}
    </Box>
  );
}
