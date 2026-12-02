import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KisaanAssistant, { RichText } from '../collaboration/KisaanAssistant';
import { assistantApi } from '../services/api';
import { savePreferences } from '../services/preferences';
import { LanguageProvider } from '../i18n';

jest.mock('../services/api', () => ({ assistantApi: { ask: jest.fn(), history: jest.fn(), clear: jest.fn() } }));

const ANSWER = {
  answer: 'Water **weekly** [1]', grounded: true,
  sources: [{ title: 'Wheat guide', kind: 'guide' }, { title: 'Wheat - Wikipedia', kind: 'web', url: 'https://en.wikipedia.org/wiki/Wheat' }],
  steps: [{ tool: 'guides', query: 'wheat', results: 1 }, { tool: 'web', query: 'wheat', results: 1 }],
};

beforeEach(() => {
  window.localStorage.clear();
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  assistantApi.history.mockResolvedValue({ items: [] });
  assistantApi.clear.mockResolvedValue({});
  assistantApi.ask.mockResolvedValue(ANSWER);
});

const ask = async (q) => {
  const box = screen.getByRole('textbox', { name: /Ask Kisaan AI|किसान AI से पूछें/ });
  fireEvent.change(box, { target: { value: q } });
  fireEvent.submit(box.closest('form'));
  await waitFor(() => expect(assistantApi.ask).toHaveBeenCalled());
};

it('asks in the app language with the saved district', async () => {
  savePreferences({ district: 'Gumla' });
  render(<KisaanAssistant />);
  await ask('How to water wheat?');
  expect(assistantApi.ask).toHaveBeenCalledWith('How to water wheat?', 'en', 'Gumla');
  expect(await screen.findByText('weekly')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Wheat - Wikipedia/ })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Wheat');
});

it('asks in Hindi when the app is in Hindi', async () => {
  render(<LanguageProvider><KisaanAssistant /></LanguageProvider>);
  await ask('गेहूं में पानी कब दें?');
  expect(assistantApi.ask).toHaveBeenCalledWith('गेहूं में पानी कब दें?', 'hi', null);
});

it('asks the question passed in from another screen once', async () => {
  render(<KisaanAssistant initialQuestion="What to do about locusts?" />);
  await waitFor(() => expect(assistantApi.ask).toHaveBeenCalledTimes(1));
  expect(assistantApi.ask).toHaveBeenCalledWith('What to do about locusts?', 'en', null);
});

it('new chat clears the conversation', async () => {
  render(<KisaanAssistant />);
  await ask('How to water wheat?');
  await screen.findByText('weekly');
  fireEvent.click(screen.getByRole('button', { name: /New chat/ }));
  await waitFor(() => expect(assistantApi.clear).toHaveBeenCalled());
  expect(screen.queryByText('weekly')).not.toBeInTheDocument();
});

it('shows the server error', async () => {
  assistantApi.ask.mockRejectedValue(new Error('Kisaan AI is busy. Try again in a minute.'));
  render(<KisaanAssistant />);
  await ask('hello');
  expect(await screen.findByText('Kisaan AI is busy. Try again in a minute.')).toBeInTheDocument();
});

it('RichText renders bullets and citations', () => {
  render(<RichText text={'- one\n- two [2]'} sources={[{}, { url: 'https://x.org' }]} />);
  expect(screen.getByText('one')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('href', 'https://x.org');
});
