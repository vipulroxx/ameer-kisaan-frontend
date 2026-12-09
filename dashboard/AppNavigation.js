import React from 'react';
import { Box, Paper, ButtonBase, Typography, Tabs, Tab, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { FaHome, FaLeaf, FaRobot, FaHandsHelping, FaComments, FaUserShield } from 'react-icons/fa';
import { useCopy } from '../i18n';

// Five places, each a group of screens. Phones get a bottom bar with big labelled buttons;
// wider screens get a side menu. Groups with more than one screen show sub-tabs on top.
export const GROUPS = [
  { key: 'today', icon: FaHome, views: ['today', 'weather'] },
  { key: 'farm', icon: FaLeaf, views: ['crops', 'recommendations', 'inventory'] },
  { key: 'assistant', icon: FaRobot, views: ['assistant'], featured: true },
  { key: 'help', icon: FaHandsHelping, views: ['issues', 'schemes'] },
  { key: 'forum', icon: FaComments, views: ['forum'] },
];
const ADMIN_GROUP = { key: 'admin', icon: FaUserShield, views: ['admin'] };

export const groupsFor = (user) => (user?.role === 'admin' ? [...GROUPS, ADMIN_GROUP] : GROUPS);
export const groupOf = (view, user) => groupsFor(user).find((g) => g.views.includes(view));

export const BOTTOM_BAR_HEIGHT = 72;

// Phones and small tablets: fixed bottom bar. Kisaan AI sits in the middle as a raised button.
export function BottomBar({ active, onGo }) {
  const { t } = useCopy();
  return (
    <Paper component="nav" aria-label={t('nav.bottom')} elevation={0} sx={{
      display: { xs: 'flex', md: 'none' }, position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: (th) => th.zIndex.appBar,
      height: `calc(${BOTTOM_BAR_HEIGHT}px + env(safe-area-inset-bottom))`, pb: 'env(safe-area-inset-bottom)',
      borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 0,
      boxShadow: '0 -8px 24px -16px rgba(0,0,0,0.35)',
    }}>
      {GROUPS.map(({ key, icon: Icon, featured }) => {
        const selected = active === key;
        return (
          <ButtonBase key={key} onClick={() => onGo(key)} aria-current={selected ? 'page' : undefined} focusRipple
            sx={{
              flex: 1, flexDirection: 'column', gap: 0.5, minWidth: 0, px: 0.5,
              color: selected ? 'primary.main' : 'text.secondary',
            }}>
            {featured ? (
              <Box aria-hidden sx={{
                width: 48, height: 48, mt: -3, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 22, color: '#fff',
                background: 'linear-gradient(135deg, #2e7044 0%, #1f5130 55%, #e3a51f 150%)',
                boxShadow: '0 8px 18px -6px rgba(31,81,48,0.7)', border: '3px solid', borderColor: 'background.paper',
              }}><Icon /></Box>
            ) : (
              <Box aria-hidden sx={{
                width: 52, height: 30, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 19,
                bgcolor: selected ? 'tint.main' : 'transparent', transition: 'background-color .2s',
              }}><Icon /></Box>
            )}
            <Typography component="span" noWrap sx={{ fontSize: '0.75rem', fontWeight: selected ? 700 : 600, maxWidth: '100%' }}>
              {t(`nav.${key}`)}
            </Typography>
          </ButtonBase>
        );
      })}
    </Paper>
  );
}

// Laptops and tablets in landscape: side menu.
export function SideMenu({ user, active, onGo }) {
  const { t } = useCopy();
  return (
    <Box component="nav" aria-label={t('nav.label')} sx={{ display: { xs: 'none', md: 'block' }, width: 232, flexShrink: 0 }}>
      <List component="div" sx={{ position: 'sticky', top: 16, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {groupsFor(user).map(({ key, icon: Icon }) => {
          const selected = active === key;
          return (
            <ListItemButton key={key} selected={selected} onClick={() => onGo(key)} aria-current={selected ? 'page' : undefined}
              sx={{
                borderRadius: 3, py: 1.25,
                '&.Mui-selected': { bgcolor: 'tint.main', color: 'primary.main' },
                '&.Mui-selected:hover': { bgcolor: 'tint.main' },
              }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit', fontSize: 20 }}><Icon aria-hidden /></ListItemIcon>
              <ListItemText primary={t(`nav.${key}`)} primaryTypographyProps={{ fontWeight: selected ? 700 : 600 }} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}

// Sub-tabs for groups with more than one screen (e.g. My farm: Crops | Which crop | Stock).
export function SubTabs({ group, view, onGo }) {
  const { t } = useCopy();
  if (!group || group.views.length < 2) return null;
  return (
    <Tabs value={group.views.indexOf(view)} onChange={(e, i) => onGo(group.views[i])} variant="scrollable" scrollButtons={false}
      aria-label={t(`nav.${group.key}`)}
      sx={{
        mb: { xs: 2, sm: 3 }, minHeight: 0,
        '& .MuiTabs-indicator': { display: 'none' },
        '& .MuiTabs-flexContainer': { gap: 1 },
        '& .MuiTab-root': {
          minHeight: 40, borderRadius: 999, px: 2, border: '1px solid', borderColor: 'divider', color: 'text.secondary',
          bgcolor: 'background.paper',
        },
        '& .MuiTab-root.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText', borderColor: 'primary.main' },
      }}>
      {group.views.map((v) => <Tab key={v} label={t(`tabs.${v}`)} />)}
    </Tabs>
  );
}
