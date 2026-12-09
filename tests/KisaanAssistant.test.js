import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KisaanAssistant, { RichText } from '../collaboration/KisaanAssistant';
import { assistantApi, inventoryApi } from '../services/api';
import { savePreferences } from '../services/preferences';
import { LanguageProvider } from '../i18n';

jest.mock('../services/api', () => ({
  assistantApi: { ask: jest.fn(), history: jest.fn(), clear: jest.fn(), conversations: jest.fn() },
  inventoryApi: { create: jest.fn() }, cropsApi: { create: jest.fn(), calendar: jest.fn() }, reportsApi: { create: jest.fn() },
}));

const ANSWER = {
  conversationId: 'c'.repeat(32),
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
  expect(assistantApi.ask).toHaveBeenCalledWith('How to water wheat?', 'en', 'Gumla', null);
  expect(await screen.findByText('weekly')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Wheat - Wikipedia/ })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Wheat');
});

it('asks in Hindi when the app is in Hindi', async () => {
  render(<LanguageProvider><KisaanAssistant /></LanguageProvider>);
  await ask('गेहूं में पानी कब दें?');
  expect(assistantApi.ask).toHaveBeenCalledWith('गेहूं में पानी कब दें?', 'hi', null, null);
});

it('asks the question passed in from another screen once', async () => {
  render(<KisaanAssistant initialQuestion="What to do about locusts?" />);
  await waitFor(() => expect(assistantApi.ask).toHaveBeenCalledTimes(1));
  expect(assistantApi.ask).toHaveBeenCalledWith('What to do about locusts?', 'en', null, null);
});

it('follow-ups continue the chat; new chat starts another without deleting the old one', async () => {
  render(<KisaanAssistant />);
  await ask('How to water wheat?');
  await screen.findByText('weekly');
  assistantApi.ask.mockClear();
  await ask('And in winter?');
  expect(assistantApi.ask).toHaveBeenCalledWith('And in winter?', 'en', null, 'c'.repeat(32));
  await waitFor(() => expect(screen.getAllByText('weekly')).toHaveLength(2));
  fireEvent.click(screen.getByRole('button', { name: /New chat/ }));
  expect(screen.queryByText('weekly')).not.toBeInTheDocument();
  expect(assistantApi.clear).not.toHaveBeenCalled();
  assistantApi.ask.mockClear();
  await ask('Paddy pests?');
  expect(assistantApi.ask).toHaveBeenCalledWith('Paddy pests?', 'en', null, null);
});

it('reopens the latest chat on load and lists, opens and deletes past chats', async () => {
  const old = 'a'.repeat(32);
  assistantApi.history.mockImplementation((id) => Promise.resolve(id === old
    ? { conversationId: old, items: [{ question: 'Old wheat question', answer: 'Old **answer**', grounded: true, sources: [] }] }
    : { conversationId: 'b'.repeat(32), items: [{ question: 'Latest question', answer: 'Latest answer', grounded: true, sources: [] }] }));
  assistantApi.conversations.mockResolvedValue({ items: [
    { id: 'b'.repeat(32), title: 'Latest question', count: 1, updatedAt: 1765000000 },
    { id: old, title: 'Old wheat question', count: 3, updatedAt: 1764000000 },
  ] });
  render(<KisaanAssistant />);
  expect(await screen.findByText('Latest answer')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Past chats' }));
  expect(await screen.findByText(/3 questions/)).toBeInTheDocument();
  fireEvent.click(screen.getByText('Old wheat question'));
  expect(await screen.findByText('Old')).toBeInTheDocument();
  expect(assistantApi.history).toHaveBeenLastCalledWith(old);

  await ask('And how much water?');
  expect(assistantApi.ask).toHaveBeenLastCalledWith('And how much water?', 'en', null, old);
  expect(await screen.findByText('weekly')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Past chats' }));
  fireEvent.click(await screen.findByRole('button', { name: /Delete this chat: Old wheat question/ }));
  await waitFor(() => expect(assistantApi.clear).toHaveBeenCalledWith(old));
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

it('offers follow-up questions under the latest answer and asks one on tap', async () => {
  window.localStorage.setItem('ak-lang', 'en');
  assistantApi.ask.mockResolvedValueOnce({ ...ANSWER, followUps: ['How much seed per acre?', 'When to harvest?'] });
  render(<LanguageProvider><KisaanAssistant /></LanguageProvider>);
  await ask('When to sow wheat?');
  const next = await screen.findByRole('button', { name: /How much seed per acre\?/ });
  expect(screen.getByText('You could also ask')).toBeInTheDocument();
  fireEvent.click(next);
  await waitFor(() => expect(assistantApi.ask).toHaveBeenLastCalledWith('How much seed per acre?', 'en', null, 'c'.repeat(32)));
  // Only the newest answer shows suggestions.
  await waitFor(() => expect(screen.queryByRole('button', { name: /When to harvest\?/ })).toBeNull());
});

it('saves a suggested action only after the farmer confirms it', async () => {
  window.localStorage.setItem('ak-lang', 'en');
  inventoryApi.create.mockResolvedValue({});
  const onOpen = jest.fn();
  assistantApi.ask.mockResolvedValueOnce({ ...ANSWER, actions: [{ type: 'add_stock', productName: 'Paddy', category: 'produce',
    variety: 'Paddy', quantity: 10, unit: 'quintal', price: 0 }] });
  render(<LanguageProvider><KisaanAssistant onOpen={onOpen} /></LanguageProvider>);
  await ask('Add 10 quintal paddy to my stock');
  expect(await screen.findByText('Add to my stock?')).toBeInTheDocument();
  expect(inventoryApi.create).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '12' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
  await waitFor(() => expect(inventoryApi.create).toHaveBeenCalledWith(expect.objectContaining({ productName: 'Paddy', quantity: 12, unit: 'quintal' })));
  fireEvent.click(await screen.findByRole('button', { name: 'Open My stock' }));
  expect(onOpen).toHaveBeenCalledWith('inventory');
});

it('links the scheme cards an answer mentions', async () => {
  window.localStorage.setItem('ak-lang', 'en');
  const onOpenScheme = jest.fn();
  assistantApi.ask.mockResolvedValueOnce({ ...ANSWER, schemes: ['pmkisan'] });
  render(<LanguageProvider><KisaanAssistant onOpenScheme={onOpenScheme} /></LanguageProvider>);
  await ask('PM-KISAN money stopped');
  fireEvent.click(await screen.findByRole('button', { name: /₹6,000 every year/ }));
  expect(onOpenScheme).toHaveBeenCalledWith('pmkisan');
});
