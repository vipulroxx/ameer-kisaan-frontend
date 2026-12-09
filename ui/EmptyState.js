import React from 'react';
import { Box, Typography } from '@mui/material';

// Friendly "nothing here yet" panel: a picture, one sentence, and the button that fixes it.
export default function EmptyState({ art, title, text, action }) {
  return (
    <Box role="status" sx={{ textAlign: 'center', py: { xs: 3, sm: 4 }, px: 2 }}>
      {art && <Box aria-hidden sx={{ width: { xs: 120, sm: 150 }, mx: 'auto', mb: 2 }}>{art}</Box>}
      {title && <Typography variant="h6" component="p">{title}</Typography>}
      {text && <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 420, mx: 'auto' }}>{text}</Typography>}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
