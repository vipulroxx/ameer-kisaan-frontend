import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import HomePage from '../landing/HomePage';
import { LanguageProvider } from '../i18n';

beforeEach(() => window.localStorage.clear());

const renderHome = (props = {}) => render(
  <LanguageProvider><ThemeProvider theme={theme}><MemoryRouter><HomePage {...props} /></MemoryRouter></ThemeProvider></LanguageProvider>,
);

it('opens in Hindi by default', () => {
  renderHome();
  expect(screen.getAllByText('स्मार्ट खेती, अमीर किसान').length).toBeGreaterThan(0);
});

it('switches to English and remembers it', () => {
  renderHome();
  fireEvent.click(screen.getAllByRole('button', { name: /भाषा बदलें/ })[0]);
  fireEvent.click(screen.getByRole('menuitem', { name: 'English' }));
  expect(window.localStorage.getItem('ak-lang')).toBe('en');
  expect(screen.queryByText('स्मार्ट खेती, अमीर किसान')).toBeNull();
});

it('starts in the saved language', () => {
  window.localStorage.setItem('ak-home-lang', 'en');
  renderHome();
  expect(screen.queryByText('स्मार्ट खेती, अमीर किसान')).toBeNull();
});

it('builds a WhatsApp share link with this site address', () => {
  renderHome();
  const link = screen.getAllByRole('link').find((a) => a.getAttribute('href')?.startsWith('https://wa.me/?text='));
  expect(link).toBeTruthy();
  expect(decodeURIComponent(link.getAttribute('href'))).toContain(window.location.origin);
});

it('shows manual install steps when the browser has no install prompt', () => {
  renderHome();
  fireEvent.click(screen.getAllByRole('button', { name: 'होम स्क्रीन पर जोड़ें' })[0]);
  expect(screen.getByText('अमीर किसान को होम स्क्रीन पर जोड़ें')).toBeInTheDocument();
});

it('uses the browser install prompt when one is offered', async () => {
  renderHome();
  const event = new Event('beforeinstallprompt');
  event.prompt = jest.fn();
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  act(() => { window.dispatchEvent(event); });
  await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'होम स्क्रीन पर जोड़ें' })[0]); });
  expect(event.prompt).toHaveBeenCalled();
  expect(screen.queryByText('अमीर किसान को होम स्क्रीन पर जोड़ें')).toBeNull();
});

it('shows the demo video in the chosen language and downloads it only on play', () => {
  renderHome();
  const video = screen.getByLabelText('वीडियो: अमीर किसान ऐप की झलक');
  expect(video).toHaveAttribute('src', expect.stringContaining('/videos/demo-hi.mp4'));
  expect(video).toHaveAttribute('preload', 'none');
  fireEvent.click(screen.getAllByRole('button', { name: /भाषा बदलें/ })[0]);
  fireEvent.click(screen.getByRole('menuitem', { name: 'English' }));
  expect(screen.getByLabelText('Video: a tour of the Ameer Kisaan app')).toHaveAttribute('src', expect.stringContaining('/videos/demo-en.mp4'));
});

it('lets a visitor in without an account', () => {
  renderHome();
  screen.getAllByRole('link', { name: 'बिना खाते के देखें' }).forEach((a) => expect(a).toHaveAttribute('href', '/app/today'));
});
