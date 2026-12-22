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
import { Sprout, StageArt } from '../ui/Illustrations';
import { Fact, MonthStrip } from '../ui/Visuals';
import ReadAloud from '../ui/ReadAloud';
import MicButton from '../ui/MicButton';
import IssueReports from '../risk_management/IssueReports';
import GovernmentSchemes from '../ecommerce/GovernmentSchemes';

// Scanning a whole screen can pass Jest's 5 seconds on a busy computer.
jest.setTimeout(30000);

expect.extend(toHaveNoViolations);

const USER = { username: 'Asha Devi', email: 'asha@example.com', userType: 'Farmer', role: 'user' };
const wrap = (ui) => render(
  <LanguageProvider><ThemeProvider theme={theme}><MemoryRouter>{ui}</MemoryRouter></ThemeProvider></LanguageProvider>,
);

beforeEach(() => {
  window.localStorage.setItem('ak-lang', 'en');
  // jsdom has no speech engine; pretend the phone has one so the listen and mic buttons render.
  window.speechSynthesis = { speak: jest.fn(), cancel: jest.fn(), getVoices: () => [] };
  window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
  window.webkitSpeechRecognition = function Recognition() {};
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
  ['Picture kit', <><Fact icon="💧" value="2" label="Water" /><MonthStrip sow={[6, 7]} harvest={[10]} lang="en" labels={{ sow: 'Sow', harvest: 'Harvest', now: 'Now' }} /><StageArt kind="flowering" /><ReadAloud text="Hello" /><ReadAloud text="Hello" compact /><MicButton value="" onChange={() => {}} /></>],
  ['Report a problem', <IssueReports />],
  ['Schemes', <GovernmentSchemes onAsk={() => {}} />],
])('%s has no detectable accessibility problems', async (name, ui) => {
  const { container } = wrap(ui);
  expect(await axe(container)).toHaveNoViolations();
});
