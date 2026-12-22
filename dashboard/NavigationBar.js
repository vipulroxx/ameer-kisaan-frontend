import React, { useState } from 'react';
import {
  AppBar, Toolbar, Box, Typography, Menu, MenuItem, Avatar, Divider, ListItemIcon,
  ListItemText, Chip, Tooltip, Button, ButtonBase, IconButton,
} from '@mui/material';
import { GiWheat } from 'react-icons/gi';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import TranslateIcon from '@mui/icons-material/Translate';
import OndemandVideoRoundedIcon from '@mui/icons-material/OndemandVideoRounded';
import { initials } from '../auth/userDisplay';
import { useCopy, LANGUAGES } from '../i18n';

const COPY = {
  en: {
    home: 'Home', login: 'Log in', open: 'Open account menu', farmer: 'Farmer', gardener: 'Home gardener', admin: 'Admin', quick: 'Quick actions', signOut: 'Sign out',
    switchLang: 'Switch language', guide: 'Watch the video guide for this page',
    items: { Profile: ['My profile', 'Farm details and activity'], Settings: ['Settings', 'Password, language, start screen'], admin: ['Admin panel', 'Reports and users'] },
    shortcuts: { assistant: 'Ask Kisaan AI', issues: 'Report a crop issue', crops: 'Record crop progress' },
  },
  hi: {
    home: 'होम', login: 'लॉग इन', open: 'खाता मेन्यू खोलें', farmer: 'किसान', gardener: 'घर का बागवान', admin: 'एडमिन', quick: 'जल्दी के काम', signOut: 'लॉग आउट',
    switchLang: 'भाषा बदलें', guide: 'इस पेज का वीडियो गाइड देखें',
    items: { Profile: ['मेरी प्रोफ़ाइल', 'खेत का विवरण और गतिविधि'], Settings: ['सेटिंग्स', 'पासवर्ड, भाषा, शुरुआती स्क्रीन'], admin: ['एडमिन पैनल', 'रिपोर्ट और उपयोगकर्ता'] },
    shortcuts: { assistant: 'किसान AI से पूछें', issues: 'फसल की समस्या बताएँ', crops: 'फसल की प्रगति दर्ज करें' },
  },
};

// Account menu entries. `key` is what App's onMenuSelect receives.
const ACCOUNT_ITEMS = [
  { key: 'Profile', icon: <PersonOutlineIcon fontSize="small" /> },
  { key: 'Settings', icon: <SettingsOutlinedIcon fontSize="small" /> },
];
const SHORTCUTS = [
  { key: 'assistant', icon: <SmartToyOutlinedIcon fontSize="small" /> },
  { key: 'crops', icon: <SpaOutlinedIcon fontSize="small" /> },
  { key: 'issues', icon: <ReportProblemOutlinedIcon fontSize="small" /> },
];

// `onGuide` (screens with a video guide only) shows the video button; `onLogin` (guests) the log-in button.
const NavigationBar = ({ appName, onMenuSelect, isAuthenticated, onHomeClick, onGuide, onLogin, user }) => {
  const { t, lang, setLang } = useCopy(COPY);
  const other = LANGUAGES.find((l) => l.code !== lang);
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const isAdmin = user?.role === 'admin';

  const choose = (menu) => {
    setAnchorEl(null);
    if (menu) onMenuSelect(menu);
  };

  return (
    <AppBar position="static" color="inherit" sx={{ bgcolor: 'brand.main', color: 'brand.contrastText', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.18)' }}>
      <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" gap={1}>
          {/* Logo + name is the home button. */}
          <ButtonBase onClick={onHomeClick} aria-label={`${appName}: ${t('home')}`} focusRipple
            sx={{ borderRadius: 999, pr: 1.25, py: 0.5, gap: 1, minWidth: 0, justifyContent: 'flex-start' }}>
            <Box aria-hidden sx={{
              width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flexShrink: 0,
              bgcolor: 'secondary.main', color: 'secondary.contrastText', fontSize: 22,
            }}><GiWheat /></Box>
            <Typography component="span" noWrap sx={{ color: 'secondary.main', fontWeight: 700, fontSize: { xs: '1.15rem', sm: '1.35rem' }, letterSpacing: 0.2 }}>
              {appName}
            </Typography>
          </ButtonBase>
          <Box sx={{ flexGrow: 1 }} />

          {/* Keep the title centred when signed out by reserving the same width. */}
          <Box sx={{ minWidth: 48, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: { xs: 0, sm: 0.5 } }}>
            {onGuide && (
              <Tooltip title={t('guide')}>
                <IconButton onClick={onGuide} aria-label={t('guide')} sx={{ color: 'secondary.main' }}><OndemandVideoRoundedIcon /></IconButton>
              </Tooltip>
            )}
            <Tooltip title={t('switchLang')}>
              <Button onClick={() => setLang(other.code)} aria-label={`${t('switchLang')}: ${other.label}`} size="small"
                startIcon={<TranslateIcon sx={{ display: { xs: 'none', sm: 'block' } }} />}
                sx={{ color: 'brand.contrastText', minWidth: 0, px: 1, fontWeight: 700, whiteSpace: 'nowrap' }}>
                {other.code === 'hi' ? 'हिं' : 'EN'}
              </Button>
            </Tooltip>
            {!isAuthenticated && onLogin && (
              <Button onClick={onLogin} variant="contained" color="secondary" size="small" sx={{ whiteSpace: 'nowrap', px: 1.5 }}>{t('login')}</Button>
            )}
            {isAuthenticated && (
              <>
                <Button
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  aria-label={t('open')}
                  aria-haspopup="menu"
                  aria-expanded={open ? 'true' : undefined}
                  sx={{
                    color: 'brand.contrastText', minWidth: 0, px: { xs: 0.5, sm: 1.5 }, gap: 1,
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                  }}
                >
                  <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', color: 'secondary.contrastText', fontSize: '0.95rem', fontWeight: 700 }}>
                    {initials(user?.username)}
                  </Avatar>
                  <Typography variant="body2" noWrap sx={{ display: { xs: 'none', md: 'block' }, maxWidth: 140, fontWeight: 600 }}>
                    {user?.username}
                  </Typography>
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={() => choose(null)}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  slotProps={{ paper: { sx: { mt: 1, width: 290, maxWidth: 'calc(100vw - 24px)', borderRadius: 2, border: '1px solid', borderColor: 'divider' } } }}
                >
                  <Box sx={{ px: 2, pt: 1, pb: 1.5, display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 700 }}>
                      {initials(user?.username)}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>{user?.username}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{user?.email}</Typography>
                      <Box display="flex" gap={0.5} mt={0.5}>
                        <Chip size="small" label={user?.userType === 'Home Gardener' ? t('gardener') : t('farmer')} color="primary" variant="outlined" />
                        {isAdmin && <Chip size="small" label={t('admin')} color="secondary" />}
                      </Box>
                    </Box>
                  </Box>
                  <Divider />
                  {ACCOUNT_ITEMS.map((item) => (
                    <MenuItem key={item.key} onClick={() => choose(item.key)} sx={{ py: 1.2 }}>
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={t('items')[item.key][0]} secondary={t('items')[item.key][1]} secondaryTypographyProps={{ variant: 'caption' }} />
                    </MenuItem>
                  ))}
                  {isAdmin && (
                    <MenuItem onClick={() => choose('admin')} sx={{ py: 1.2 }}>
                      <ListItemIcon><AdminPanelSettingsOutlinedIcon fontSize="small" /></ListItemIcon>
                      <ListItemText primary={t('items').admin[0]} secondary={t('items').admin[1]} secondaryTypographyProps={{ variant: 'caption' }} />
                    </MenuItem>
                  )}
                  <Divider />
                  <Typography variant="overline" color="text.secondary" sx={{ px: 2, display: 'block' }}>{t('quick')}</Typography>
                  {SHORTCUTS.map((item) => (
                    <MenuItem key={item.key} onClick={() => choose(item.key)}>
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={t(`shortcuts.${item.key}`)} />
                    </MenuItem>
                  ))}
                  <Divider />
                  <MenuItem onClick={() => choose('Logout')} sx={{ color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'inherit' }}><LogoutIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primary={t('signOut')} />
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavigationBar;
