import React from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import { useCopy } from '../i18n';

const COPY = {
  en: {
    title: 'Create a free account to use this',
    why: {
      crops: 'Your crops and their photos are saved in your account, so you can follow them day by day.',
      inventory: 'Your seed, fertiliser and tool list is saved in your account.',
      assistant: 'Kisaan AI answers your farming questions and keeps your chats private in your account.',
      issues: 'Your problem reports and the replies to them are kept in your account.',
      forum: 'The community is for members, so everyone knows who they are talking to.',
    },
    create: 'Create free account', login: 'I have an account', free: 'Free. Weather, crop guide and schemes stay open without an account.',
  },
  hi: {
    title: 'इसके लिए मुफ़्त खाता बनाएँ',
    why: {
      crops: 'आपकी फसलें और उनकी फ़ोटो आपके खाते में सहेजी जाती हैं, ताकि आप हर दिन उन पर नज़र रख सकें।',
      inventory: 'आपके बीज, खाद और औज़ारों की सूची आपके खाते में सहेजी जाती है।',
      assistant: 'किसान AI खेती के सवालों के जवाब देता है और आपकी बातचीत आपके खाते में निजी रखता है।',
      issues: 'आपकी बताई समस्याएँ और उनके जवाब आपके खाते में रहते हैं।',
      forum: 'चौपाल सदस्यों के लिए है, ताकि सबको पता हो कि वे किससे बात कर रहे हैं।',
    },
    create: 'मुफ़्त खाता बनाएँ', login: 'मेरा खाता है', free: 'मुफ़्त। मौसम, फसल गाइड और योजनाएँ बिना खाते के भी खुली हैं।',
  },
};

// Shown to guests in place of a screen that saves something.
export default function AccountNeeded({ view, onRegister, onLogin }) {
  const { t } = useCopy(COPY);
  return (
    <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 440, mx: 'auto', py: { xs: 4, sm: 8 } }}>
      <Box aria-hidden sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'tint.main', color: 'primary.main' }}>
        <LockOpenOutlinedIcon sx={{ fontSize: 36 }} />
      </Box>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>{t('title')}</Typography>
      <Typography>{t(`why.${view}`)}</Typography>
      <Button variant="contained" size="large" fullWidth onClick={onRegister}>{t('create')}</Button>
      <Button variant="outlined" size="large" fullWidth onClick={onLogin}>{t('login')}</Button>
      <Typography variant="body2" color="text.secondary">{t('free')}</Typography>
    </Stack>
  );
}
