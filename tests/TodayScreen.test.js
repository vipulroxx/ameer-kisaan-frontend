import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TodayScreen from '../dashboard/TodayScreen';
import { LanguageProvider } from '../i18n';

beforeEach(() => {
  window.localStorage.setItem('ak-lang', 'en');
  global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
});

it('greets the farmer and opens every feature from its tile', () => {
  const onGo = jest.fn();
  render(<LanguageProvider><TodayScreen user={{ username: 'Asha Devi' }} onGo={onGo} /></LanguageProvider>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Asha$/);
  fireEvent.click(screen.getByRole('button', { name: /Ask Kisaan AI anything/ }));
  expect(onGo).toHaveBeenLastCalledWith('assistant');
  for (const [name, key] of [[/Report a problem/, 'issues'], [/Government schemes/, 'schemes'], [/Chaupal/, 'forum'], [/My stock/, 'inventory']]) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(onGo).toHaveBeenLastCalledWith(key);
  }
  expect(screen.getByRole('link', { name: /Kisan Call Centre/ })).toHaveAttribute('href', 'tel:18001801551');
});

it('is fully in Hindi when the app is in Hindi', () => {
  window.localStorage.setItem('ak-lang', 'hi');
  render(<LanguageProvider><TodayScreen user={{ username: 'आशा' }} onGo={jest.fn()} /></LanguageProvider>);
  expect(screen.getByRole('button', { name: /समस्या बताएँ/ })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /किसान कॉल सेंटर/ })).toBeInTheDocument();
});
