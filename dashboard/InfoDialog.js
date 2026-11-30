import React from 'react';
import { Dialog, Box, Typography, IconButton, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const InfoDialog = ({ open, onClose, title, steps, videoUrl }) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <Box sx={{ padding: { xs: 2, sm: 3 }, bgcolor: '#f9f9f9', borderRadius: '8px' }}>
        <Box display="flex" alignItems="flex-start" gap={1}>
          <Typography variant="h6" gutterBottom align="center" sx={{ flexGrow: 1, pl: 5 }}>
            {title}
          </Typography>
          <IconButton onClick={onClose} aria-label="Close" sx={{ mt: -1, mr: -1 }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ marginY: 2 }} />

        <Typography variant="body1" align="center" gutterBottom>
          Follow these steps to understand how to use this component effectively.
        </Typography>

        <List>
          {steps.map((step, index) => (
            <ListItem key={index} sx={{ px: { xs: 0, sm: 2 } }}>
              <ListItemIcon sx={{ minWidth: 40 }}>
                <CheckCircleIcon color="primary" />
              </ListItemIcon>
              <ListItemText primary={step} />
            </ListItem>
          ))}
        </List>

        {videoUrl && (
          <Box mt={2} sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 1, overflow: 'hidden' }}>
            <iframe
              src={videoUrl}
              title="Tutorial Video"
              frameBorder="0"
              allowFullScreen
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            />
          </Box>
        )}
      </Box>
    </Dialog>
  );
};

export default InfoDialog;
