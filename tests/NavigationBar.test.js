import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import NavigationBar from '../dashboard/NavigationBar';

const USER = { username: 'Sita Devi', email: 'sita@example.com', userType: 'Farmer', role: 'user' };

function setup(props = {}) {
  const onMenuSelect = jest.fn();
  const onHomeClick = jest.fn();
  render(
    <ThemeProvider theme={theme}>
      <NavigationBar appName="Ameer Kisaan" isAuthenticated user={USER}
        onMenuSelect={onMenuSelect} onHomeClick={onHomeClick} {...props} />
    </ThemeProvider>,
  );
  return { onMenuSelect, onHomeClick };
}

it('shows no account menu when signed out', () => {
  setup({ isAuthenticated: false, user: null });
  expect(screen.queryByLabelText('Open account menu')).toBeNull();
  expect(screen.getByRole('button', { name: /Ameer Kisaan: Home/ })).toBeInTheDocument();
});

it('shows initials and opens a menu with the user details', () => {
  setup();
  const button = screen.getByLabelText('Open account menu');
  expect(button).toHaveTextContent('SD');
  fireEvent.click(button);
  expect(screen.getByText('sita@example.com')).toBeInTheDocument();
  expect(screen.getByRole('menuitem', { name: /My profile/ })).toBeInTheDocument();
  expect(screen.getByRole('menuitem', { name: /Settings/ })).toBeInTheDocument();
  expect(screen.queryByRole('menuitem', { name: /Admin panel/ })).toBeNull();
});

it.each([
  [/My profile/, 'Profile'],
  [/Settings/, 'Settings'],
  [/Ask Kisaan AI/, 'assistant'],
  [/Report a crop issue/, 'issues'],
  [/Record crop progress/, 'crops'],
  [/Sign out/, 'Logout'],
])('menu item %s sends %s', (name, key) => {
  const { onMenuSelect } = setup();
  fireEvent.click(screen.getByLabelText('Open account menu'));
  fireEvent.click(screen.getByRole('menuitem', { name }));
  expect(onMenuSelect).toHaveBeenCalledWith(key);
});

it('offers the admin panel to admins only', () => {
  const { onMenuSelect } = setup({ user: { ...USER, role: 'admin' } });
  fireEvent.click(screen.getByLabelText('Open account menu'));
  fireEvent.click(screen.getByRole('menuitem', { name: /Admin panel/ }));
  expect(onMenuSelect).toHaveBeenCalledWith('admin');
});

it('home button calls onHomeClick', () => {
  const { onHomeClick } = setup();
  fireEvent.click(screen.getByRole('button', { name: /Ameer Kisaan: Home/ }));
  expect(onHomeClick).toHaveBeenCalled();
});

it('language button switches the app between Hindi and English', async () => {
  const { LanguageProvider } = require('../i18n');
  render(
    <LanguageProvider>
      <ThemeProvider theme={theme}>
        <NavigationBar appName="Ameer Kisaan" isAuthenticated user={USER} onMenuSelect={jest.fn()} onHomeClick={jest.fn()} />
      </ThemeProvider>
    </LanguageProvider>,
  );
  expect(screen.getByLabelText('खाता मेन्यू खोलें')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /भाषा बदलें/ }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'English' }));
  expect(await screen.findByLabelText('Open account menu')).toBeInTheDocument();
  expect(window.localStorage.getItem('ak-lang')).toBe('en');
});
