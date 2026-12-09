import { getPreferences, savePreferences, resetPreferences, DEFAULT_PREFERENCES } from '../services/preferences';

beforeEach(() => window.localStorage.clear());

it('returns defaults when nothing is saved', () => {
  expect(getPreferences()).toEqual(DEFAULT_PREFERENCES);
});

it('saves and merges changes', () => {
  savePreferences({ startTab: 'forum' });
  savePreferences({ district: 'Gumla' });
  expect(getPreferences()).toEqual({ ...DEFAULT_PREFERENCES, startTab: 'forum', district: 'Gumla' });
});

it('survives corrupt or non-object storage', () => {
  window.localStorage.setItem('ak-preferences', '{not json');
  expect(getPreferences()).toEqual(DEFAULT_PREFERENCES);
  window.localStorage.setItem('ak-preferences', '"a string"');
  expect(getPreferences()).toEqual(DEFAULT_PREFERENCES);
});

it('reset clears saved values', () => {
  savePreferences({ startTab: 'forum' });
  expect(resetPreferences()).toEqual(DEFAULT_PREFERENCES);
  expect(window.localStorage.getItem('ak-preferences')).toBeNull();
});

it('keeps working when storage throws', () => {
  const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  expect(savePreferences({ startTab: 'crops' }).startTab).toBe('crops');
  spy.mockRestore();
});
