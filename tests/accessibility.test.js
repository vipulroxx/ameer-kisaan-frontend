// Automated accessibility checks (axe-core rules: labels, roles, names, landmarks, ARIA).
// Colour contrast can't be measured in jsdom; the theme's colours are chosen for WCAG AA instead.
import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import { LanguageProvider } from '../i18n';
import TodayScreen from '../dashboard/TodayScreen';
import Login from '../auth/Login';
import Registration from '../auth/Registration';
import Settings from '../auth/Settings';
import NavigationBar from '../dashboard/NavigationBar';
import { BottomBar, SideMenu } from '../dashboard/AppNavigation';
import EmptyState from '../ui/EmptyState';
import ScreenHeader from '../ui/ScreenHeader';
import { Sprout } from '../ui/Illustrations';

expect.extend(toHaveNoViolations);

const USER = { username: 'Asha Devi', email: 'asha@example.com', userType: 'Farmer', role: 'user' };
const wrap = (ui) => render(
  <LanguageProvider><ThemeProvider theme={theme}><MemoryRouter>{ui}</MemoryRouter></ThemeProvider></LanguageProvider>,
);

beforeEach(() => {
  window.localStorage.setItem('ak-lang', 'en');
  global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
});

it.each([
  ['Today', <TodayScreen user={USER} onGo={() => {}} />],
  ['Login', <Login onLogin={() => {}} toggleForm={() => {}} />],
  ['Registration', <Registration onRegister={() => {}} toggleForm={() => {}} />],
  ['Settings', <Settings user={USER} tabs={[{ key: 'today', label: 'Today' }]} onLogout={() => {}} />],
  ['Top bar', <NavigationBar appName="Ameer Kisaan" isAuthenticated user={USER} onMenuSelect={() => {}} onHomeClick={() => {}} />],
  ['Menus', <><SideMenu user={USER} active="today" onGo={() => {}} /><BottomBar active="today" onGo={() => {}} /></>],
  ['Header and empty state', <><ScreenHeader title="My crops" subtitle="Track each stage" art={<Sprout />} /><EmptyState art={<Sprout />} text="Nothing yet" /></>],
])('%s has no detectable accessibility problems', async (name, ui) => {
  const { container } = wrap(ui);
  expect(await axe(container)).toHaveNoViolations();
});
