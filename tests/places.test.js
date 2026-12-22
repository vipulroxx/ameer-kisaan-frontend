import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import PlacePicker from '../dashboard/PlacePicker';
import { fetchWeather, nowAt } from '../dashboard/WeatherCard';
import { placeName, savedPlace, searchPlaces } from '../services/places';
import { savePreferences } from '../services/preferences';
import { RULES } from '../utils/validators';
import { LanguageProvider } from '../i18n';

const reply = (body) => jest.fn().mockResolvedValue({ ok: true, json: async () => body });
const NAIROBI = { name: 'Nairobi', admin1: 'Nairobi County', country: 'Kenya', latitude: -1.28333, longitude: 36.81667 };

beforeEach(() => { window.localStorage.clear(); window.localStorage.setItem('ak-lang', 'en'); });

it('accepts names in Hindi, Santali and English at sign-up', () => {
  ['आशा देवी', 'क्‍षमा', 'ᱥᱟᱱᱛᱟᱲᱤ', "Ram O'Neil"].forEach((n) => expect([n, RULES.username(n)]).toEqual([n, '']));
  ['ab', '<b>x</b>', 'a@b.com'].forEach((n) => expect(RULES.username(n)).toBe('username'));
});

it('uses Ranchi, then the saved district, then a saved world place', () => {
  expect(savedPlace()).toEqual({ district: 'Ranchi' });
  savePreferences({ district: 'Gumla' });
  expect(placeName(savedPlace(), 'hi')).toBe('गुमला');
  savePreferences({ place: { name: 'Nairobi', lat: -1.28, lon: 36.82 } });
  expect(placeName(savedPlace(), 'en')).toBe('Nairobi');
  savePreferences({ place: { name: 'Broken', lat: 'x' } });
  expect(savedPlace()).toEqual({ district: 'Gumla' });
});

it('asks for the forecast at that place, in its own time zone', async () => {
  global.fetch = reply({});
  await fetchWeather({ place: { lat: -1.28, lon: 36.82 } });
  expect(global.fetch.mock.calls[0][0]).toContain('latitude=-1.28&longitude=36.82&timezone=auto');
});

it('searches in the app language and rounds the position to about 1 km', async () => {
  global.fetch = reply({ results: [NAIROBI] });
  expect(await searchPlaces('नैरोबी', 'hi')).toEqual([{ name: 'Nairobi', sub: 'Nairobi County, Kenya', lat: -1.28, lon: 36.82 }]);
  expect(global.fetch.mock.calls[0][0]).toContain('language=hi');
  global.fetch = reply({});
  expect(await searchPlaces('zzz', 'en')).toEqual([]);
});

it('reads the clock at the place, not on this device', () => {
  const now = new Date('2026-12-23T20:00:00Z');
  expect(nowAt({ utc_offset_seconds: 10800 }, now).getHours()).toBe(23);
  expect(nowAt({ utc_offset_seconds: -18000 }, now).getHours()).toBe(15);
  expect(nowAt({}, now)).toBe(now);
});

it('finds and picks a place anywhere', async () => {
  jest.useFakeTimers();
  global.fetch = reply({ results: [NAIROBI] });
  const onChange = jest.fn();
  render(<LanguageProvider><PlacePicker label="Ranchi" onChange={onChange} /></LanguageProvider>);
  const box = screen.getByRole('combobox');
  act(() => box.focus());
  fireEvent.change(box, { target: { value: 'nairobi' } });
  await act(async () => { jest.advanceTimersByTime(450); });
  jest.useRealTimers();
  expect(global.fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(await screen.findByText('Nairobi County, Kenya'));
  expect(onChange).toHaveBeenCalledWith({ place: { name: 'Nairobi', sub: 'Nairobi County, Kenya', lat: -1.28, lon: 36.82 } });
});

it('says so when the phone will not share its location', async () => {
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (ok, fail) => fail(new Error('denied')) } });
  render(<LanguageProvider><PlacePicker label="Ranchi" onChange={jest.fn()} /></LanguageProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not get your location');
});
