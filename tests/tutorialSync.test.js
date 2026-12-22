import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import TutorialGate from '../tutorial/TutorialGate';
import STARTS from '../tutorial/timings.json';
import { sameSentence } from '../tutorial/sync';
import { TUTORIALS } from '../tutorial/tutorials';
import { LANGUAGES, LanguageProvider } from '../i18n';

let play;
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('ak-lang', 'en');
  play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
});
afterEach(() => jest.restoreAllMocks());

it('every video has the same sentences, in order, in every recorded language', () => {
  TUTORIALS.forEach((v) => {
    const all = LANGUAGES.filter((l) => l.video).map((l) => STARTS[v][l.code]);
    all.forEach((x) => expect(x).toHaveLength(STARTS[v].en.length));
    all.forEach((x) => expect(x).toEqual([...x].sort((a, b) => a - b)));
  });
});

it('finds the start of the same sentence', () => {
  const { hi, en } = STARTS.weather;
  expect(sameSentence('weather', 'en', 'hi', en[3] + 1)).toBe(hi[3]);
  expect(sameSentence('weather', 'hi', 'en', hi[5])).toBe(en[5]);
  expect(sameSentence('weather', 'en', 'hi', 999)).toBe(hi[hi.length - 1]);
  expect(sameSentence('weather', 'en', 'hi', 1)).toBe(0);
  expect(sameSentence('weather', 'en', 'en', 12.3)).toBe(12.3);
  expect(sameSentence('weather', 'hi', 'bn', hi[3] + 1)).toBe(STARTS.weather.bn[3]);
  expect(sameSentence('unknown', 'en', 'hi', 7)).toBe(7);
});

const watch = (time) => {
  render(<LanguageProvider><TutorialGate view="weather" userId="sync" /></LanguageProvider>);
  const v = document.querySelector('video');
  v.currentTime = time;
  fireEvent.playing(v);
  fireEvent.timeUpdate(v);
  return v;
};
const hindi = (v) => {
  fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
  v.currentTime = 0; // what a browser does when the file changes
  fireEvent.timeUpdate(v);
  fireEvent.loadedMetadata(v);
};

it('switching language carries on from the same sentence', () => {
  const v = watch(STARTS.weather.en[4] + 2);
  play.mockClear();
  hindi(v);
  expect(v.getAttribute('src')).toMatch(/weather-hi\.mp4$/);
  expect(v.currentTime).toBe(STARTS.weather.hi[4]);
  expect(play).toHaveBeenCalled();
});

it('a paused video keeps its place and stays paused; a finished one starts again', () => {
  const v = watch(STARTS.weather.en[4] + 2);
  fireEvent.pause(v);
  play.mockClear();
  hindi(v);
  expect(v.currentTime).toBe(STARTS.weather.hi[4]);
  expect(play).not.toHaveBeenCalled();
  fireEvent.playing(v);
  fireEvent.ended(v);
  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  v.currentTime = 0;
  fireEvent.loadedMetadata(v);
  expect(v.currentTime).toBe(0);
});
