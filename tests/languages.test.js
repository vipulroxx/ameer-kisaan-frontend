import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { addPack, districtName, LANGUAGES, LanguageProvider, makeT, pick, translate, useCopy } from '../i18n';
import { aiLang, ALL_LANGUAGES, baseLang, videoLang } from '../i18n/languages';
import { pairId } from '../i18n/pairId';
import LanguageButton from '../i18n/LanguageButton';
import { check } from '../../../scripts/i18n/check';
import { build, parseCsv, sheet, toCsv } from '../../../scripts/i18n/pack';
import { pairs, problems } from '../../../scripts/i18n/extract';

const PAIR = { id: pairId('Use {n} kg, 5–10 ml', '{n} किलो, 5–10 मिली डालें'), en: 'Use {n} kg, 5–10 ml', hi: '{n} किलो, 5–10 मिली डालें', where: ['x'] };
const row = (over) => ({ id: PAIR.id, translation: '{n} কেজি, ৫–১০ মিলি', approved_by: 'AB', ...over });

beforeEach(() => window.localStorage.clear());

it('the app’s own Hindi keeps every fact of the English', () => {
  expect(problems).toEqual([]);
  const wrong = pairs.filter((p) => check(p.en, p.hi).length).map((p) => p.en);
  // Both write an English ordinal ("1st", "2nd") as a Hindi word.
  expect(wrong).toEqual(['Nursery: June 2nd fortnight to early July, after the first good monsoon rain.', 'Crown root initiation (1st irrigation)']);
});

it('only finished languages are offered, and each live pack covers every line', () => {
  expect(LANGUAGES.map((l) => l.code).slice(0, 2)).toEqual(['hi', 'en']);
  LANGUAGES.filter((l) => l.fallback).forEach((l) => {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const pack = require(`../../../public/lang/${l.code}.json`);
    expect(pairs.filter((p) => !pack.strings[p.id]).map((p) => p.en)).toEqual([]);
  });
  expect(new Set(ALL_LANGUAGES.map((l) => l.code)).size).toBe(ALL_LANGUAGES.length);
});

it('catches a changed dose, phone number, placeholder or unit in any script', () => {
  expect(check(PAIR.en, row().translation)).toEqual([]);
  ['{n} কেজি, ৫–১০০ মিলি', '{m} কেজি, ৫–১০ মিলি', 'কেজি'].forEach((bad) => expect(check(PAIR.en, bad)).not.toEqual([]));
  expect(check('Call 1800-180-1551', 'Call 1800-180-1515')).not.toEqual([]);
  expect(check('25% at 40°C', '25 at 40°C')).not.toEqual([]);
});

it('refuses to build a language with a missing, unapproved or altered line', () => {
  expect(build([PAIR], [row()])).toEqual({ strings: { [PAIR.id]: row().translation }, errors: [] });
  [[], [row({ translation: ' ' })], [row({ approved_by: '' })], [row({ translation: '{n} কেজি, ৫০ মিলি' })]].forEach((rows) => {
    expect(build([PAIR], rows).errors).toHaveLength(1);
  });
});

it('the reviewer sheet survives a round trip and drops lines whose source changed', () => {
  const rows = sheet([PAIR], [row({ note: 'says "ok",\nfine' })]);
  const back = parseCsv(toCsv(rows));
  expect(back[0]).toMatchObject({ english: PAIR.en, hindi: PAIR.hi, translation: row().translation, note: 'says "ok",\nfine' });
  expect(sheet([{ ...PAIR, id: 'new' }], back)[0].translation).toBeUndefined();
});

it('uses the approved text and otherwise falls back to Hindi, telling same-English words apart', () => {
  addPack('bn', { [pairId('Open', 'खोलें')]: 'খুলুন', [pairId('Ranchi', 'रांची')]: 'রাঁচি', [pairId('pest', 'pest')]: 'পোকা' });
  expect(districtName('Ranchi', 'bn')).toBe('রাঁচি');
  expect(translate('Open', 'खोलें', 'bn')).toBe('খুলুন');
  expect(pick({ en: 'Open', hi: 'खुली' }, 'bn')).toBe('खुली');
  expect(translate(['Open', { a: 'Open' }], ['खोलें', { a: 'खोलें' }], 'bn')).toEqual(['খুলুন', { a: 'খুলুন' }]);
  expect(translate([['pest', 'Open']], [['pest', 'खोलें']], 'bn')).toEqual([['pest', 'খুলুন']]);
  expect(makeT({ en: { a: 'Open' }, hi: { a: 'खोलें' } }, 'bn')('a')).toBe('খুলুন');
  expect([aiLang('bn'), aiLang('sat'), aiLang('en'), videoLang('sat')]).toEqual(['bn', 'hi', 'en', 'hi']);
  expect([baseLang('bn'), baseLang('en'), baseLang('hi')]).toEqual(['hi', 'en', 'hi']);
});

it('offers a menu, in each language’s own script, once there are more than two', () => {
  const Now = () => <p>{`now:${useCopy().lang}`}</p>;
  render(<LanguageProvider initial="en"><LanguageButton languages={ALL_LANGUAGES.slice(0, 3)} /><Now /></LanguageProvider>);
  fireEvent.click(screen.getByRole('button', { name: /Change language/ }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'हिन्दी' }));
  expect(screen.getByText('now:hi')).toBeInTheDocument();
});

it('keeps the spaces around joining words when a language is built', () => {
  const pairs = [{ id: 'a', en: ' and ', hi: ' और ', where: ['x'] }];
  const { strings, errors } = require('../../../scripts/i18n/pack').build(pairs, [{ id: 'a', translation: 'এবং', approved_by: 'Speaker' }]);
  expect(errors).toEqual([]);
  expect(strings.a).toBe(' এবং ');
});
