import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KisaanAssistant from '../collaboration/KisaanAssistant';
import { assistantApi } from '../services/api';
import { savePreferences } from '../services/preferences';

jest.mock('../services/api', () => ({ assistantApi: { ask: jest.fn(), history: jest.fn() } }));

beforeEach(() => {
  window.localStorage.clear();
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  assistantApi.history.mockResolvedValue({ items: [] });
  assistantApi.ask.mockResolvedValue({ answer: 'Water weekly [1]', grounded: true, sources: [{ title: 'Wheat guide' }] });
});

const ask = async (q) => {
  const box = screen.getByPlaceholderText('Ask about your crops...');
  fireEvent.change(box, { target: { value: q } });
  fireEvent.submit(box.closest('form'));
  await waitFor(() => expect(assistantApi.ask).toHaveBeenCalled());
};

it('asks in English by default', async () => {
  render(<KisaanAssistant />);
  await ask('How to water wheat?');
  expect(assistantApi.ask).toHaveBeenCalledWith('How to water wheat?', 'en');
});

it('uses the language chosen in Settings', async () => {
  savePreferences({ assistantLanguage: 'hi' });
  render(<KisaanAssistant />);
  await ask('गेहूं में पानी कब दें?');
  expect(assistantApi.ask).toHaveBeenCalledWith('गेहूं में पानी कब दें?', 'hi');
});
