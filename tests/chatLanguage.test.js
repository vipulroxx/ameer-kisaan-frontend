import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import KisaanAssistant from '../collaboration/KisaanAssistant';
import { languageOfText } from '../collaboration/chatLanguage';
import ReadAloud from '../ui/ReadAloud';
import { assistantApi } from '../services/api';
import { LanguageProvider, useLang } from '../i18n';

jest.mock('../services/api', () => ({
  assistantApi: { ask: jest.fn(), history: jest.fn(), clear: jest.fn(), conversations: jest.fn(), translate: jest.fn() },
  inventoryApi: {}, cropsApi: { calendar: jest.fn() }, reportsApi: {},
}));

const item = (id, q, a) => ({ id, question: q, answer: a, grounded: true, sources: [], followUps: [] });
const HI = { new: { question: 'नया सवाल', answer: 'नया जवाब यहाँ', followUps: [] }, old: { question: 'पुराना सवाल', answer: 'पुराना जवाब यहाँ', followUps: [] } };
const Switch = () => { const { setLang } = useLang(); return <><button type="button" onClick={() => setLang('hi')}>to-hi</button><button type="button" onClick={() => setLang('en')}>to-en</button></>; };
const open = (ui = <KisaanAssistant />) => render(<LanguageProvider initial="en"><Switch />{ui}</LanguageProvider>);
const tap = (name) => fireEvent.click(screen.getByText(name));

beforeEach(() => {
  window.localStorage.clear();
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  assistantApi.history.mockResolvedValue({ conversationId: 'c', items: [item('new', 'New question', 'New answer here'), item('old', 'Old question', 'Old answer here')] });
  assistantApi.translate.mockImplementation((id) => Promise.resolve(HI[id]));
});

it('turns the whole open chat, questions and answers, into the new language, newest first', async () => {
  open();
  await screen.findByText('Old answer here');
  expect(assistantApi.translate).not.toHaveBeenCalled();
  tap('to-hi');
  for (const x of ['नया सवाल', 'नया जवाब यहाँ', 'पुराना सवाल', 'पुराना जवाब यहाँ']) expect(await screen.findByText(x)).toBeInTheDocument();
  expect(assistantApi.translate.mock.calls).toEqual([['new', 'hi'], ['old', 'hi']]);
  tap('to-en');
  expect(screen.getByText('Old answer here')).toBeInTheDocument();
  tap('to-hi');
  expect(screen.getByText('पुराना जवाब यहाँ')).toBeInTheDocument();
  expect(assistantApi.translate).toHaveBeenCalledTimes(2); // nothing is asked for twice
});

it('uses translations saved earlier without asking the AI', async () => {
  assistantApi.history.mockResolvedValue({ conversationId: 'c', items: [{ ...item('new', 'New question', 'New answer here'), translations: { hi: HI.new } }] });
  open();
  await screen.findByText('New answer here');
  tap('to-hi');
  expect(screen.getByText('नया जवाब यहाँ')).toBeInTheDocument();
  expect(assistantApi.translate).not.toHaveBeenCalled();
});

it('shows the original on request, and always when no safe translation exists', async () => {
  assistantApi.translate.mockImplementation((id) => (id === 'new' ? Promise.resolve(HI.new) : Promise.reject(Object.assign(new Error('unsafe'), { status: 422 }))));
  open();
  await screen.findByText('Old answer here');
  tap('to-hi');
  expect(await screen.findByText(/इसका भरोसेमंद अनुवाद नहीं हो सका/)).toBeInTheDocument();
  expect(screen.getByText('Old answer here')).toBeInTheDocument();
  tap('मूल देखें');
  expect(screen.getByText('New answer here')).toBeInTheDocument();
  tap('अनुवाद देखें');
  expect(screen.getByText('नया जवाब यहाँ')).toBeInTheDocument();
});

it('stops when the AI is busy, says so, and tries again on request', async () => {
  assistantApi.translate.mockRejectedValue(Object.assign(new Error('किसान AI अभी व्यस्त है।'), { status: 503 }));
  open();
  await screen.findByText('Old answer here');
  tap('to-hi');
  expect(await screen.findByText('किसान AI अभी व्यस्त है।')).toBeInTheDocument();
  expect(assistantApi.translate).toHaveBeenCalledTimes(1);
  assistantApi.translate.mockImplementation((id) => Promise.resolve(HI[id]));
  tap('फिर कोशिश करें');
  expect(await screen.findByText('पुराना जवाब यहाँ')).toBeInTheDocument();
});

it('a new answer can be switched too', async () => {
  assistantApi.history.mockResolvedValue({ items: [] });
  assistantApi.ask.mockResolvedValue({ answer: 'New answer here', sources: [], grounded: true, steps: [], conversationId: 'c', messageId: 'new' });
  open();
  const box = screen.getByRole('textbox', { name: /Ask Kisaan AI/ });
  fireEvent.change(box, { target: { value: 'New question' } });
  fireEvent.submit(box.closest('form'));
  await screen.findByText('New answer here');
  tap('to-hi');
  expect(await screen.findByText('नया सवाल')).toBeInTheDocument();
  expect(screen.getByText('नया जवाब यहाँ')).toBeInTheDocument();
});

it('reading aloud carries on from the same sentence in the new language', async () => {
  const said = [];
  window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
  window.speechSynthesis = { speak: (u) => said.push(u), cancel: jest.fn(), getVoices: () => [] };
  const Lines = () => <ReadAloud text={useLang().lang === 'hi' ? ['एक', 'दो', 'तीन'] : ['one', 'two', 'three']} />;
  open(<Lines />);
  fireEvent.click(screen.getByRole('button', { name: 'Listen' }));
  act(() => said[0].onend());
  tap('to-hi');
  await waitFor(() => expect(said.map((u) => u.text)).toEqual(['one', 'two', 'दो']));
  expect(said[2].lang).toBe('hi-IN');
  act(() => said[1].onend()); // the cancelled English voice must not start another line
  act(() => said[2].onend());
  act(() => said[3].onend());
  expect(said.map((u) => u.text)).toEqual(['one', 'two', 'दो', 'तीन']);
  expect(screen.getByRole('button', { name: 'सुनें' })).toBeInTheDocument();
});

it('tells Hindi from English even with product names in the other script', () => {
  expect(['गेहूँ में DAP डालें', 'Sow धान in June', '', '[phone removed] हाँ जी', 'গমে DAP দিন।'].map(languageOfText)).toEqual(['hi', 'en', 'en', 'hi', 'bn']);
});

it('shows the listen button once a late voice for the language has loaded', async () => {
  const on = {};
  let voices = [];
  window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
  window.speechSynthesis = { speak: jest.fn(), cancel: jest.fn(), getVoices: () => voices, addEventListener: (e, f) => { on[e] = f; }, removeEventListener: jest.fn() };
  window.localStorage.setItem('ak-lang', 'bn');
  global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
  render(<LanguageProvider><ReadAloud text="এক" /></LanguageProvider>);
  expect(screen.queryByRole('button')).toBeNull();
  voices = [{ lang: 'bn-IN' }];
  act(() => on.voiceschanged());
  expect(await screen.findByRole('button')).toBeInTheDocument();
});
