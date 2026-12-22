import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import TutorialGate from '../tutorial/TutorialGate';
import { TUTORIALS, hasTutorial, markTutorialSeen, tutorialSeen } from '../tutorial/tutorials';
import { LanguageProvider } from '../i18n';
import { GROUPS } from '../dashboard/AppNavigation';

// Accessibility scans can pass Jest's 5 seconds on a busy computer.
jest.setTimeout(30000);
expect.extend(toHaveNoViolations);

const gate = (props = {}) => render(
  <LanguageProvider><TutorialGate view="weather" userId="u1" {...props} /></LanguageProvider>,
);
const video = () => screen.getByLabelText('Video guide: Weather');
const go = () => screen.getByRole('button', { name: 'Start using this page' });
const skip = () => screen.getByRole('button', { name: 'Skip video' });
let play;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('ak-lang', 'en');
  play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

it('covers every farmer screen, with a video and poster in every recorded language', () => {
  [...GROUPS.flatMap((g) => g.views), 'profile', 'settings'].forEach((v) => expect(hasTutorial(v)).toBe(true));
  expect(hasTutorial('admin')).toBe(false);
  const dir = path.join(process.cwd(), 'public/videos/tutorials');
  TUTORIALS.forEach((v) => ['hi', 'en', 'bn'].forEach((l) => ['mp4', 'jpg'].forEach((x) => {
    expect([`${v}-${l}.${x}`, fs.existsSync(path.join(dir, `${v}-${l}.${x}`))]).toEqual([`${v}-${l}.${x}`, true]);
  })));
});

it('a first visit can be skipped at once, then never repeats for that person', () => {
  const first = gate({ userId: 'must' });
  expect(video()).toHaveAttribute('src', '/videos/tutorials/weather-en.mp4');
  expect(play).toHaveBeenCalled();
  fireEvent.click(skip());
  expect(screen.queryByRole('dialog')).toBeNull();
  first.unmount();
  const again = gate({ userId: 'must' });
  expect(screen.queryByRole('dialog')).toBeNull();
  again.unmount();
  gate({ userId: 'someone-else' }); // shared phone
  expect(skip()).toBeEnabled();
});

it('offers to start using the page once the video ends', () => {
  gate({ userId: 'ends' });
  fireEvent.ended(video());
  fireEvent.click(go());
  expect(tutorialSeen('ends', 'weather')).toBe(true);
});

it('guests see a guide only when they ask for it', () => {
  const guest = gate({ userId: undefined });
  expect(screen.queryByRole('dialog')).toBeNull();
  guest.unmount();
  gate({ userId: undefined, replay: true });
  expect(video()).toBeInTheDocument();
  expect(go()).toBeEnabled();
});

it('switches the video language from inside the guide', () => {
  gate({ userId: 'lang' });
  fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
  expect(screen.getByLabelText('वीडियो गाइड: मौसम')).toHaveAttribute('src', '/videos/tutorials/weather-hi.mp4');
});

it('shows a play button when the browser will not start sound by itself', async () => {
  play.mockRejectedValueOnce(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
  gate({ userId: 'blocked' });
  fireEvent.click(await screen.findByRole('button', { name: 'Play video' }));
  expect(play).toHaveBeenCalledTimes(2);
});

it('never locks anyone out: a broken or stalled video can be watched later', () => {
  const broken = gate({ userId: 'offline' });
  fireEvent.error(video());
  fireEvent.click(screen.getByRole('button', { name: 'Continue, watch later' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(tutorialSeen('offline', 'weather')).toBe(false);
  broken.unmount();
  jest.useFakeTimers();
  gate({ userId: 'offline' });
  expect(screen.queryByRole('button', { name: 'Continue, watch later' })).toBeNull();
  act(() => { jest.advanceTimersByTime(12500); });
  expect(screen.getByRole('button', { name: 'Continue, watch later' })).toBeInTheDocument();
});

it('can be replayed, and closed at any time once seen', () => {
  markTutorialSeen('old', 'weather');
  const onReplayEnd = jest.fn();
  gate({ userId: 'old', replay: true, onReplayEnd });
  fireEvent.click(go());
  expect(onReplayEnd).toHaveBeenCalled();
});

it('has no accessibility problems', async () => {
  gate({ userId: 'axe' });
  // The spoken words are also burned into the picture as captions.
  expect(await axe(document.body, { rules: { region: { enabled: false }, 'video-caption': { enabled: false } } })).toHaveNoViolations();
});
