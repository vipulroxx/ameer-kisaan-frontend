import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardActionArea, CardContent, Dialog, DialogTitle, DialogContent, DialogActions,
  Button, List, ListItem, ListItemIcon, ListItemText, Chip, Link, Stack,
} from '@mui/material';
import {
  FaBug, FaLeaf, FaCloudRain, FaGlobeAsia, FaWater, FaMoneyBillWave, FaToolbox, FaTruck, FaUsers, FaGavel,
  FaFire, FaTree, FaBiohazard,
} from 'react-icons/fa';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import { useCopy, pick } from '../i18n';
import { RISKS, HELPLINES } from './riskData';

const ICONS = {
  bug: FaBug, leaf: FaLeaf, rain: FaCloudRain, soil: FaGlobeAsia, water: FaWater, money: FaMoneyBillWave, tools: FaToolbox,
  truck: FaTruck, people: FaUsers, gavel: FaGavel, fire: FaFire, tree: FaTree, hazard: FaBiohazard,
};

const COPY = {
  en: {
    title: 'What to do when something goes wrong', intro: 'Choose a problem to see practical steps and who to call. You can report it to an agriculture officer from there.',
    steps: 'What to do now', call: 'Who to call', report: 'Report this to an officer', ask: 'Ask Kisaan AI', helplines: 'Helplines',
  },
  hi: {
    title: 'कुछ गड़बड़ हो तो क्या करें', intro: 'समस्या चुनें, तुरंत करने वाले काम और किसे फ़ोन करें यह देखें। वहीं से कृषि अधिकारी को शिकायत भेज सकते हैं।',
    steps: 'अभी क्या करें', call: 'किसे फ़ोन करें', report: 'अधिकारी को शिकायत भेजें', ask: 'किसान AI से पूछें', helplines: 'हेल्पलाइन',
  },
};

export const HelplineList = ({ keys, lang }) => (
  <Stack spacing={1}>
    {HELPLINES.filter((h) => !keys || keys.includes(h.key)).map((h) => (
      <Box key={h.key} display="flex" alignItems="center" gap={1.5}>
        <PhoneInTalkOutlinedIcon color="primary" fontSize="small" />
        <Link href={`tel:${h.number.replace(/-/g, '')}`} sx={{ fontWeight: 700, minWidth: 110 }}>{h.number}</Link>
        <Typography variant="body2" color="text.secondary">{h[lang]}</Typography>
      </Box>
    ))}
  </Stack>
);

const RiskGuide = ({ onReport, onAsk }) => {
  const { t, lang } = useCopy(COPY);
  const [open, setOpen] = useState(null);
  const risk = RISKS.find((r) => r.key === open);
  const Icon = risk ? ICONS[risk.icon] : null;

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('title')}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('intro')}</Typography>
      <Grid container spacing={1.5}>
        {RISKS.map((r) => {
          const I = ICONS[r.icon];
          return (
            <Grid item xs={6} sm={4} md={3} key={r.key}>
              <Card variant="outlined" sx={{ height: '100%', borderRadius: 3 }}>
                <CardActionArea onClick={() => setOpen(r.key)} sx={{ height: '100%', alignItems: 'flex-start' }}>
                  <CardContent sx={{ p: 1.75 }}>
                    <Box sx={{ color: 'primary.main', fontSize: 22, mb: 0.5 }}><I /></Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.25 }}>{r[lang]}</Typography>
                    <Typography variant="caption" color="text.secondary">{pick(r.sum, lang)}</Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: 'rgba(46,125,50,0.06)' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>{t('helplines')}</Typography>
        <HelplineList lang={lang} />
      </Box>

      <Dialog open={!!risk} onClose={() => setOpen(null)} fullWidth maxWidth="sm">
        {risk && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ color: 'primary.main', display: 'flex' }}><Icon /></Box>{risk[lang]}
            </DialogTitle>
            <DialogContent dividers>
              <Typography variant="body2" color="text.secondary" gutterBottom>{pick(risk.sum, lang)}</Typography>
              <Typography variant="subtitle2" sx={{ mt: 1.5, fontWeight: 700 }}>{t('steps')}</Typography>
              <List dense>
                {pick(risk.steps, lang).map((s) => (
                  <ListItem key={s} alignItems="flex-start" disableGutters>
                    <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}><CheckCircleOutlineIcon color="success" fontSize="small" /></ListItemIcon>
                    <ListItemText primary={s} />
                  </ListItem>
                ))}
              </List>
              <Typography variant="subtitle2" sx={{ mt: 1, mb: 1, fontWeight: 700 }}>{t('call')}</Typography>
              <HelplineList keys={risk.contacts} lang={lang} />
              <Chip sx={{ mt: 2 }} icon={<SpaOutlinedIcon />} label={`${t('ask')}: “${pick(risk.ai, lang)}”`} onClick={() => { setOpen(null); onAsk?.(pick(risk.ai, lang)); }} clickable variant="outlined" />
            </DialogContent>
            <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Button onClick={() => setOpen(null)}>{t('close')}</Button>
              <Button variant="contained" startIcon={<ReportProblemOutlinedIcon />} onClick={() => { setOpen(null); onReport?.(risk.key); }}>{t('report')}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default RiskGuide;
