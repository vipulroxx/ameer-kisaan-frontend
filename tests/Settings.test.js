import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import Settings from '../auth/Settings';
import { authApi } from '../services/api';
import { getPreferences } from '../services/preferences';
import { LanguageProvider } from '../i18n';

jest.mock('../services/api', () => ({ authApi: { changePassword: jest.fn() } }));

const TABS = [{ key: 'weather', label: 'Weather' }, { key: 'forum', label: 'Community Forum' }];
const USER = { email: 'ramesh@example.com' };

beforeEach(() => { jest.clearAllMocks(); window.localStorage.clear(); });

const renderSettings = (props = {}) => render(
  <ThemeProvider theme={theme}>
    <MemoryRouter><Settings user={USER} tabs={TABS} onLogout={jest.fn()} {...props} /></MemoryRouter>
  </ThemeProvider>,
);

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => screen.getByRole('button', { name: 'Change password' });

it('keeps the button disabled until every rule passes', () => {
  renderSettings();
  fill(/Current password/, 'old-pass-1');
  fill(/^New password/, 'short1');
  fill(/Confirm new password/, 'short1');
  expect(submit()).toBeDisabled();
  fill(/^New password/, 'ramesh-farm-2026');          // contains email name
  fill(/Confirm new password/, 'ramesh-farm-2026');
  expect(submit()).toBeDisabled();
  fill(/^New password/, 'green-fields-2026');
  expect(submit()).toBeDisabled();                     // confirm doesn't match
  fill(/Confirm new password/, 'green-fields-2026');
  expect(submit()).toBeEnabled();
});

it('changes the password and clears the form', async () => {
  authApi.changePassword.mockResolvedValue({});
  renderSettings();
  fill(/Current password/, 'old-pass-1');
  fill(/^New password/, 'green-fields-2026');
  fill(/Confirm new password/, 'green-fields-2026');
  fireEvent.click(submit());
  await waitFor(() => expect(authApi.changePassword).toHaveBeenCalledWith('old-pass-1', 'green-fields-2026'));
  expect(await screen.findByText(/Every other device has been signed out/)).toBeInTheDocument();
  expect(screen.getByLabelText(/Current password/)).toHaveValue('');
});

it('shows the server error', async () => {
  authApi.changePassword.mockRejectedValue(new Error('Current password is incorrect.'));
  renderSettings();
  fill(/Current password/, 'wrong-pass-1');
  fill(/^New password/, 'green-fields-2026');
  fill(/Confirm new password/, 'green-fields-2026');
  fireEvent.click(submit());
  expect(await screen.findByText('Current password is incorrect.')).toBeInTheDocument();
});

it('show/hide toggles password visibility', () => {
  renderSettings();
  const field = screen.getByLabelText(/Current password/);
  expect(field).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getAllByLabelText('Show password')[0]);
  expect(field).toHaveAttribute('type', 'text');
});

it('saves the start screen and district', () => {
  renderSettings();
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Start screen' }));
  fireEvent.click(within(screen.getByRole('listbox')).getByText('Community Forum'));
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Your district' }));
  fireEvent.click(within(screen.getByRole('listbox')).getByText('Gumla'));
  expect(getPreferences()).toMatchObject({ startTab: 'forum', district: 'Gumla' });
  fireEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }));
  expect(getPreferences()).toMatchObject({ startTab: 'weather', district: '' });
});

it('changes the theme and text size', () => {
  renderSettings();
  fireEvent.click(screen.getByRole('button', { name: 'Largest text' }));
  expect(getPreferences().textSize).toBe('larger');
  expect(document.documentElement.style.fontSize).toBe('125%');
  fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
  expect(window.localStorage.getItem('mui-mode')).toBe('dark');
  fireEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }));
  expect(document.documentElement.style.fontSize).toBe('100%');
  expect(window.localStorage.getItem('mui-mode')).toBe('system');
});

it('switches the whole app to Hindi', () => {
  render(
    <LanguageProvider>
      <ThemeProvider theme={theme}>
        <MemoryRouter><Settings user={USER} tabs={TABS} onLogout={jest.fn()} /></MemoryRouter>
      </ThemeProvider>
    </LanguageProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByRole('button', { name: 'Change password' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
  expect(screen.getByRole('button', { name: 'पासवर्ड बदलें' })).toBeInTheDocument();
  expect(window.localStorage.getItem('ak-lang')).toBe('hi');
  expect(document.documentElement.lang).toBe('hi');
});

it('sign out calls onLogout', () => {
  const onLogout = jest.fn();
  renderSettings({ onLogout });
  fireEvent.click(screen.getByRole('button', { name: /Sign out of this device/ }));
  expect(onLogout).toHaveBeenCalled();
});
