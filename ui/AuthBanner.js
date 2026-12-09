import React from 'react';
import { Box } from '@mui/material';

// Photo strip across the top of the sign-in and sign-up cards (20 KB, lazy-decoded).
export default function AuthBanner() {
  return (
    <Box aria-hidden sx={{
      position: 'relative', mx: { xs: -2.5, sm: -4 }, mt: { xs: -2.5, sm: -4 }, mb: 2.5, height: { xs: 120, sm: 150 }, overflow: 'hidden',
      '&::after': {
        content: '""', position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, var(--mui-palette-background-paper) 100%)',
      },
    }}>
      <Box component="img" src={`${process.env.PUBLIC_URL}/posters/farmer-banner.jpg`} alt="" decoding="async" width={720} height={240}
        sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 30%', display: 'block' }} />
    </Box>
  );
}
