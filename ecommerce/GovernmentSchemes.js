import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip, Collapse, Stack,
} from '@mui/material';
import ReadAloud from '../ui/ReadAloud';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import { useCopy, pick } from '../i18n';
import { HelplineList } from '../risk_management/RiskGuide';
import ScreenHeader from '../ui/ScreenHeader';
import { Support } from '../ui/Illustrations';

const COPY = {
  en: {
    title: 'Schemes and services for Jharkhand farmers', short: 'Free to apply. Confirm amounts at your block office.', intro: 'Applying for any government scheme is free. Amounts and dates change every season — confirm on the official portal or at your block agriculture office.',
    all: 'All', state: 'Jharkhand', central: 'Central', benefit: 'What you get', who: 'Who can apply', docs: 'Documents', how: 'How to apply',
    details: 'Details', hide: 'Hide', portal: 'Official portal', ask: 'Ask Kisaan AI', helplines: 'Helplines',
  },
  hi: {
    title: 'झारखंड के किसानों के लिए योजनाएँ और सेवाएँ', short: 'आवेदन निःशुल्क है। रक़म प्रखंड कार्यालय से पक्की करें।', intro: 'किसी भी सरकारी योजना में आवेदन निःशुल्क है। रक़म और तारीख हर मौसम बदलती है — आधिकारिक पोर्टल या प्रखंड कृषि कार्यालय से पुष्टि करें।',
    all: 'सभी', state: 'झारखंड', central: 'केंद्र', benefit: 'क्या मिलेगा', who: 'कौन आवेदन कर सकता है', docs: 'दस्तावेज़', how: 'आवेदन कैसे करें',
    details: 'विवरण', hide: 'छिपाएँ', portal: 'आधिकारिक पोर्टल', ask: 'किसान AI से पूछें', helplines: 'हेल्पलाइन',
  },
};

const S = (en, hi) => ({ en, hi });

export const SCHEMES = [
  {
    key: 'farmer_id', scope: 'central', name: S('Farmer ID (AgriStack Farmer Registry)', 'किसान पहचान पत्र (एग्रीस्टैक फ़ार्मर रजिस्ट्री)'),
    benefit: S('An 11-digit digital Farmer ID linked to your Aadhaar and land records, so you can apply for PM-KISAN, crop relief and KCC without submitting land papers each time.',
      'आधार और ज़मीन के रिकॉर्ड से जुड़ा 11 अंकों का डिजिटल किसान पहचान पत्र, जिससे पीएम-किसान, फसल राहत और KCC के लिए हर बार ज़मीन के कागज़ नहीं देने पड़ते।'),
    who: S('Every farmer with land in Jharkhand; ask the block office about tenant and sharecropper rules.', 'झारखंड में ज़मीन वाले हर किसान; बटाईदार के नियम प्रखंड कार्यालय से पूछें।'),
    docs: [S('Aadhaar card', 'आधार कार्ड'), S('Mobile linked to Aadhaar (for OTP)', 'आधार से जुड़ा मोबाइल (OTP के लिए)'), S('Land record: khatiyan / rasid', 'ज़मीन का रिकॉर्ड: खतियान / रसीद')],
    how: [S('Visit a Pragya Kendra (CSC) or the block agriculture office, or self-register on the AgriStack portal for Jharkhand.', 'प्रज्ञा केंद्र (CSC) या प्रखंड कृषि कार्यालय जाएँ, या झारखंड के एग्रीस्टैक पोर्टल पर ख़ुद पंजीकरण करें।'),
      S('Verify Aadhaar with OTP, add your land details and e-sign. Keep the Enrollment ID.', 'OTP से आधार सत्यापित करें, ज़मीन का विवरण जोड़ें और ई-साइन करें। नामांकन आईडी सँभालकर रखें।'),
      S('After verification you get the 11-digit Farmer ID — add it to your Ameer Kisaan profile.', 'सत्यापन के बाद 11 अंकों का किसान आईडी मिलेगा — इसे अमीर किसान प्रोफ़ाइल में जोड़ें।')],
    link: 'https://agristack.gov.in', ai: S('How do I get my Farmer ID in Jharkhand?', 'झारखंड में किसान पहचान पत्र कैसे बनवाएँ?'),
  },
  {
    key: 'jrfry', scope: 'state', name: S('Jharkhand Rajya Fasal Rahat Yojana (crop relief)', 'झारखंड राज्य फसल राहत योजना'),
    benefit: S('Relief paid to your bank account when crops are lost to drought, flood or other calamity. No premium. myScheme lists ₹4,000 per acre for loss above 50% (lower for 30–50%), up to 5 acres.',
      'सूखा, बाढ़ या आपदा से फसल नुकसान पर बैंक खाते में राहत राशि। कोई प्रीमियम नहीं। myScheme के अनुसार 50% से ज़्यादा नुकसान पर ₹4,000 प्रति एकड़ (30–50% पर कम), 5 एकड़ तक।'),
    who: S('Small and marginal farmers of Jharkhand — land owners (raiyat) and sharecroppers (bataidar).', 'झारखंड के छोटे और सीमांत किसान — रैयत और बटाईदार दोनों।'),
    docs: [S('Aadhaar and Aadhaar-linked bank passbook', 'आधार और आधार से जुड़ी बैंक पासबुक'), S('Land record or sharecropper self-declaration', 'ज़मीन का रिकॉर्ड या बटाईदार स्व-घोषणा'), S('Crop and area sown this season', 'इस मौसम की फसल और रकबा')],
    how: [S('Register every season before the last date on the JRFRY portal or at a Pragya Kendra.', 'हर मौसम अंतिम तारीख से पहले JRFRY पोर्टल या प्रज्ञा केंद्र पर पंजीकरण करें।'),
      S('If crops are damaged, inform the block office quickly and keep dated photos.', 'फसल नुकसान होने पर तुरंत प्रखंड कार्यालय को बताएँ और तारीख वाली फ़ोटो रखें।')],
    link: 'https://jrfry.jharkhand.gov.in', ai: S('How do I register for Jharkhand Rajya Fasal Rahat Yojana?', 'झारखंड राज्य फसल राहत योजना में पंजीकरण कैसे करें?'),
  },
  {
    key: 'jkrmy', scope: 'state', name: S('Jharkhand Krishi Rin Mafi Yojana (loan waiver)', 'झारखंड कृषि ऋण माफ़ी योजना'),
    benefit: S('Waiver of standard crop loans from banks so you can take a fresh crop loan.', 'बैंक के मानक फसल ऋण की माफ़ी, ताकि नया फसल ऋण ले सकें।'),
    who: S('Jharkhand farmers with an eligible standard crop loan account (check the current cut-off date on the portal).', 'योग्य मानक फसल ऋण खाते वाले झारखंड के किसान (कट-ऑफ़ तारीख पोर्टल पर देखें)।'),
    docs: [S('Aadhaar', 'आधार'), S('Loan account details from your bank', 'बैंक से ऋण खाते का विवरण'), S('Land record', 'ज़मीन का रिकॉर्ड')],
    how: [S('Check your status on the JKRMY portal or at a Pragya Kendra; complete Aadhaar authentication.', 'JKRMY पोर्टल या प्रज्ञा केंद्र पर स्थिति देखें; आधार प्रमाणीकरण पूरा करें।'),
      S('Questions: Directorate of Agriculture, Ranchi — 0651-2233549.', 'सवाल: कृषि निदेशालय, रांची — 0651-2233549।')],
    link: 'https://jkrmy.jharkhand.gov.in', ai: S('Is my crop loan covered by Jharkhand Krishi Rin Mafi?', 'क्या मेरा फसल ऋण झारखंड कृषि ऋण माफ़ी में आएगा?'),
  },
  {
    key: 'pmkisan', scope: 'central', name: S('PM-KISAN', 'पीएम-किसान'),
    benefit: S('₹6,000 a year in three instalments, paid directly to your bank account.', 'साल में ₹6,000 तीन किस्तों में, सीधे बैंक खाते में।'),
    who: S('Land-holding farmer families (income-tax payers and some others are excluded).', 'ज़मीन वाले किसान परिवार (आयकर दाता और कुछ अन्य शामिल नहीं)।'),
    docs: [S('Aadhaar', 'आधार'), S('Aadhaar-seeded bank account', 'आधार से जुड़ा बैंक खाता'), S('Land record', 'ज़मीन का रिकॉर्ड')],
    how: [S('Register at pmkisan.gov.in or a Pragya Kendra.', 'pmkisan.gov.in या प्रज्ञा केंद्र पर पंजीकरण करें।'),
      S('Complete e-KYC (OTP or face) — instalments stop without it. Helpline 155261.', 'ई-केवाईसी (OTP या चेहरा) पूरा करें — इसके बिना किस्त रुक जाती है। हेल्पलाइन 155261।')],
    link: 'https://pmkisan.gov.in', ai: S('My PM-KISAN instalment stopped. What should I do?', 'मेरी पीएम-किसान की किस्त रुक गई है, क्या करूँ?'),
  },
  {
    key: 'kcc', scope: 'central', name: S('Kisan Credit Card (KCC)', 'किसान क्रेडिट कार्ड (KCC)'),
    benefit: S('Low-interest short-term loans for crops, animals and fisheries, with an extra interest benefit for paying on time.', 'फसल, पशुपालन और मछली पालन के लिए कम ब्याज पर अल्पकालिक ऋण; समय पर चुकाने पर ब्याज में अतिरिक्त छूट।'),
    who: S('Farmers, tenant farmers, sharecroppers and SHG / JLG members.', 'किसान, बटाईदार और स्वयं सहायता समूह / संयुक्त देयता समूह के सदस्य।'),
    docs: [S('Aadhaar and photo', 'आधार और फ़ोटो'), S('Land record or tenancy proof', 'ज़मीन का रिकॉर्ड या बटाई का प्रमाण'), S('Bank account', 'बैंक खाता')],
    how: [S('Apply at any bank branch; the Farmer ID makes it faster.', 'किसी भी बैंक शाखा में आवेदन करें; किसान आईडी से जल्दी होता है।')],
    link: 'https://www.myscheme.gov.in/search?q=kisan%20credit%20card', ai: S('How do I apply for a Kisan Credit Card?', 'किसान क्रेडिट कार्ड के लिए आवेदन कैसे करें?'),
  },
  {
    key: 'shc', scope: 'central', name: S('Soil Health Card', 'मृदा स्वास्थ्य कार्ड'),
    benefit: S('Free soil test with the right fertiliser and lime dose for your field.', 'निःशुल्क मिट्टी जाँच, साथ में आपके खेत के लिए सही खाद और चूने की मात्रा।'),
    who: S('All farmers.', 'सभी किसान।'),
    docs: [S('Aadhaar and mobile number', 'आधार और मोबाइल नंबर')],
    how: [S('Ask the block agriculture office or KVK for the sampling date; collect the card and follow its dose.', 'प्रखंड कृषि कार्यालय या KVK से नमूना लेने की तारीख पूछें; कार्ड लेकर उसी मात्रा में खाद डालें।')],
    link: 'https://soilhealth.dac.gov.in', ai: S('How do I read my soil health card?', 'मृदा स्वास्थ्य कार्ड कैसे पढ़ें?'),
  },
  {
    key: 'kusum', scope: 'state', name: S('PM-KUSUM solar pumps (Jharkhand)', 'पीएम-कुसुम सोलर पंप (झारखंड)'),
    benefit: S('Solar irrigation pumps with a large government subsidy — no diesel or electricity bills.', 'बड़े सरकारी अनुदान पर सोलर सिंचाई पंप — डीज़ल या बिजली का ख़र्च नहीं।'),
    who: S('Farmers with a water source (well, pond, stream) on their land.', 'जिनकी ज़मीन पर पानी का स्रोत (कुआँ, तालाब, नाला) हो।'),
    docs: [S('Aadhaar, land record, bank account, photo', 'आधार, ज़मीन का रिकॉर्ड, बैंक खाता, फ़ोटो')],
    how: [S('Apply on the PM-KUSUM Jharkhand portal when applications open; pay your share only through the portal.', 'आवेदन खुलने पर पीएम-कुसुम झारखंड पोर्टल पर आवेदन करें; अपना हिस्सा केवल पोर्टल से ही जमा करें।')],
    link: 'https://pmkusum.jharkhand.gov.in', ai: S('How can I get a solar pump on subsidy in Jharkhand?', 'झारखंड में अनुदान पर सोलर पंप कैसे मिलेगा?'),
  },
  {
    key: 'enam', scope: 'central', name: S('e-NAM and mandi prices', 'ई-नाम और मंडी भाव'),
    benefit: S('See today\'s prices in nearby mandis and sell online through e-NAM mandis in Jharkhand.', 'पास की मंडियों के आज के भाव देखें और झारखंड की ई-नाम मंडियों में ऑनलाइन बेचें।'),
    who: S('All farmers and FPOs.', 'सभी किसान और FPO।'),
    docs: [S('Aadhaar, bank account, mobile', 'आधार, बैंक खाता, मोबाइल')],
    how: [S('Check prices on agmarknet.gov.in before selling; register on enam.gov.in or at the mandi.', 'बेचने से पहले agmarknet.gov.in पर भाव देखें; enam.gov.in या मंडी में पंजीकरण करें।')],
    link: 'https://enam.gov.in', ai: S('Where can I see today\'s paddy price in my district?', 'मेरे ज़िले में आज धान का भाव कहाँ देखूँ?'),
  },
];

// The one thing each scheme gives, as a picture and a few big words.
export const LOOK = {
  farmer_id: ['🪪', S('11-digit Farmer ID', '11 अंकों का किसान आईडी'), '#1e6f9f'],
  jrfry: ['🌧️', S('₹4,000 / acre for crop loss', 'फसल नुकसान पर ₹4,000 / एकड़'), '#0277bd'],
  jkrmy: ['🏦', S('Crop loan waiver', 'फसल ऋण माफ़ी'), '#6a1b9a'],
  pmkisan: ['💰', S('₹6,000 every year', 'हर साल ₹6,000'), '#2e7d32'],
  kcc: ['💳', S('Low-interest crop loan', 'कम ब्याज पर फसल ऋण'), '#a8760c'],
  shc: ['🧪', S('Free soil test', 'मुफ़्त मिट्टी जाँच'), '#8d6e63'],
  kusum: ['☀️', S('Solar pump on subsidy', 'अनुदान पर सोलर पंप'), '#ef6c00'],
  enam: ['📈', S("Today's mandi prices", 'आज के मंडी भाव'), '#00897b'],
};

function SchemeCard({ s, open, onToggle, onAsk, t, lang }) {
  const [icon, headline, tone] = LOOK[s.key] || ['📄', s.name, '#1f5130'];
  const say = [pick(s.name, lang), pick(headline, lang), `${t('benefit')}: ${pick(s.benefit, lang)}`, `${t('who')}: ${pick(s.who, lang)}`,
    `${t('docs')}: ${s.docs.map((d) => pick(d, lang)).join(', ')}`, `${t('how')}: ${s.how.map((d) => pick(d, lang)).join(' ')}`];
  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, bgcolor: `color-mix(in srgb, ${tone} 12%, transparent)` }}>
        <Box aria-hidden sx={{ width: 56, height: 56, flexShrink: 0, borderRadius: 2, display: 'grid', placeItems: 'center', fontSize: 30, bgcolor: 'background.paper' }}>{icon}</Box>
        <Box flexGrow={1} minWidth={0}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.25, color: `color-mix(in srgb, ${tone} 65%, var(--mui-palette-text-primary))` }}>{pick(headline, lang)}</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{pick(s.name, lang)}</Typography>
        </Box>
        <ReadAloud text={say} compact />
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" gap={0.75} mb={1}><Chip size="small" label={t(s.scope)} color={s.scope === 'state' ? 'success' : 'default'} /></Box>
        <Typography variant="body2"><span aria-hidden>🎁 </span><b>{t('benefit')}:</b> {pick(s.benefit, lang)}</Typography>
        <Typography variant="body2" sx={{ mt: 0.75 }}><span aria-hidden>🧑‍🌾 </span><b>{t('who')}:</b> {pick(s.who, lang)}</Typography>
        <Collapse in={open}>
          <Typography variant="subtitle2" component="h2" sx={{ mt: 1.5, mb: 0.75 }}>{t('docs')}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {s.docs.map((d) => <Chip key={d.en} icon={<DescriptionOutlinedIcon />} label={pick(d, lang)} variant="outlined" sx={{ height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }} />)}
          </Box>
          <Typography variant="subtitle2" component="h2" sx={{ mt: 1.5, mb: 0.75 }}>{t('how')}</Typography>
          <Stack spacing={1}>
            {s.how.map((d, i) => (
              <Box key={d.en} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
                <Box aria-hidden sx={{ width: 28, height: 28, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: '0.85rem', bgcolor: 'primary.main', color: 'primary.contrastText' }}>{i + 1}</Box>
                <Typography variant="body2" sx={{ pt: 0.25 }}>{pick(d, lang)}</Typography>
              </Box>
            ))}
          </Stack>
        </Collapse>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button size="small" onClick={onToggle} aria-expanded={open}>{open ? t('hide') : t('details')}</Button>
        <Button size="small" variant="contained" href={s.link} target="_blank" rel="noopener noreferrer" endIcon={<OpenInNewIcon fontSize="small" />}>{t('portal')}</Button>
        {onAsk && <Button size="small" startIcon={<SpaOutlinedIcon />} onClick={() => onAsk(pick(s.ai, lang))}>{t('ask')}</Button>}
      </CardActions>
    </Card>
  );
}

// `focus` (a scheme key, e.g. from a Kisaan AI answer) opens that card and scrolls to it.
const GovernmentSchemes = ({ onAsk, focus }) => {
  const { t, lang } = useCopy(COPY);
  const [scope, setScope] = useState('all');
  const [open, setOpen] = useState(focus ? { [focus]: true } : {});
  useEffect(() => {
    if (!focus) return;
    setScope('all');
    setOpen((o) => ({ ...o, [focus]: true }));
    const id = setTimeout(() => document.getElementById(`scheme-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    return () => clearTimeout(id);
  }, [focus]);
  const shown = SCHEMES.filter((s) => scope === 'all' || s.scope === scope);
  return (
    <>
    <ScreenHeader title={t('title')} subtitle={t('short')} speak={[t('title'), t('intro')]} art={<Support />} />
    <Box>
      <Box role="group" aria-label={t('all')} sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {['all', 'state', 'central'].map((k) => (
          <Chip key={k} clickable aria-pressed={scope === k} onClick={() => setScope(k)} label={t(k)}
            color={scope === k ? 'primary' : 'default'} variant={scope === k ? 'filled' : 'outlined'} sx={{ minHeight: 40, fontSize: '0.95rem' }} />
        ))}
      </Box>
      <Grid container spacing={2}>
        {shown.map((s) => (
          <Grid item xs={12} md={6} key={s.key} id={`scheme-${s.key}`} sx={{ scrollMarginTop: 16 }}>
            <SchemeCard s={s} open={!!open[s.key]} onToggle={() => setOpen({ ...open, [s.key]: !open[s.key] })} onAsk={onAsk} t={t} lang={lang} />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: 'rgba(46,125,50,0.06)' }}>
        <Typography variant="subtitle2" component="h2" sx={{ fontWeight: 700, mb: 1 }}>{t('helplines')}</Typography>
        <HelplineList lang={lang} />
      </Box>
    </Box>
    </>
  );
};

export default GovernmentSchemes;
