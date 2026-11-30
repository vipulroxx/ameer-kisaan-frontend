import React, { useState } from 'react';
import {
  AppBar, Toolbar, Box, Typography, Menu, MenuItem, IconButton, Avatar, Divider, ListItemIcon,
  ListItemText, Chip, Tooltip, Button,
} from '@mui/material';
import { FaHome } from 'react-icons/fa';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { useTheme } from '@mui/material/styles';
import { initials } from '../auth/userDisplay';

// Account menu entries. `key` is what App's onMenuSelect receives.
const ACCOUNT_ITEMS = [
  { key: 'Profile', label: 'My profile', hint: 'Farm details and activity', icon: <PersonOutlineIcon fontSize="small" /> },
  { key: 'Settings', label: 'Settings', hint: 'Password, language, start screen', icon: <SettingsOutlinedIcon fontSize="small" /> },
];
const SHORTCUTS = [
  { key: 'assistant', label: 'Ask Kisaan AI', icon: <SmartToyOutlinedIcon fontSize="small" /> },
  { key: 'issues', label: 'Report a crop issue', icon: <ReportProblemOutlinedIcon fontSize="small" /> },
];

const NavigationBar = ({ appName, onMenuSelect, isAuthenticated, onHomeClick, user }) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const isAdmin = user?.role === 'admin';

  const choose = (menu) => {
    setAnchorEl(null);
    if (menu) onMenuSelect(menu);
  };

  return (
    <AppBar position="static" style={{ backgroundColor: theme.palette.primary.main, boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)' }}>
      <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" gap={1}>
          <Tooltip title="Home">
            <IconButton onClick={onHomeClick} aria-label="Home" sx={{ color: 'secondary.main' }}>
              <FaHome style={{ fontSize: '1.4rem' }} />
            </IconButton>
          </Tooltip>

          <Box display="flex" alignItems="center" sx={{ flexGrow: 1, justifyContent: 'center', minWidth: 0 }}>
            <Typography variant="h4" component="span" noWrap sx={{ color: 'secondary.main', letterSpacing: { xs: 0.5, sm: 1 }, fontSize: { xs: 'clamp(1.05rem, 5.6vw, 1.5rem)', sm: '1.8rem', md: '2.125rem' } }}>
              {appName.toUpperCase()}
            </Typography>
          </Box>

          {/* Keep the title centred when signed out by reserving the same width. */}
          <Box sx={{ minWidth: 48, display: 'flex', justifyContent: 'flex-end' }}>
            {isAuthenticated && (
              <>
                <Button
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  aria-label="Open account menu"
                  aria-haspopup="menu"
                  aria-expanded={open ? 'true' : undefined}
                  sx={{
                    color: 'primary.contrastText', minWidth: 0, px: { xs: 0.5, sm: 1.5 }, gap: 1,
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
                  slotProps={{ paper: { sx: { mt: 1, width: 290, maxWidth: 'calc(100vw - 24px)', borderRadius: 3, border: '1px solid', borderColor: 'divider' } } }}
                >
                  <Box sx={{ px: 2, pt: 1, pb: 1.5, display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 700 }}>
                      {initials(user?.username)}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>{user?.username}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{user?.email}</Typography>
                      <Box display="flex" gap={0.5} mt={0.5}>
                        <Chip size="small" label={user?.userType || 'Farmer'} color="primary" variant="outlined" />
                        {isAdmin && <Chip size="small" label="Admin" color="secondary" />}
                      </Box>
                    </Box>
                  </Box>
                  <Divider />
                  {ACCOUNT_ITEMS.map((item) => (
                    <MenuItem key={item.key} onClick={() => choose(item.key)} sx={{ py: 1.2 }}>
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={item.label} secondary={item.hint} secondaryTypographyProps={{ variant: 'caption' }} />
                    </MenuItem>
                  ))}
                  {isAdmin && (
                    <MenuItem onClick={() => choose('admin')} sx={{ py: 1.2 }}>
                      <ListItemIcon><AdminPanelSettingsOutlinedIcon fontSize="small" /></ListItemIcon>
                      <ListItemText primary="Admin panel" secondary="Reports and users" secondaryTypographyProps={{ variant: 'caption' }} />
                    </MenuItem>
                  )}
                  <Divider />
                  <Typography variant="overline" color="text.secondary" sx={{ px: 2, display: 'block' }}>Quick actions</Typography>
                  {SHORTCUTS.map((item) => (
                    <MenuItem key={item.key} onClick={() => choose(item.key)}>
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={item.label} />
                    </MenuItem>
                  ))}
                  <Divider />
                  <MenuItem onClick={() => choose('Logout')} sx={{ color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'inherit' }}><LogoutIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primary="Sign out" />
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
