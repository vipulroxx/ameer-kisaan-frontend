// Device-local app preferences (start screen, district for weather and Kisaan AI).
// The app language has its own key; see i18n/index.js.
//
// These are display choices only, never credentials or personal data, so
// localStorage is fine here (the session token stays in memory; see api.js).

const KEY = 'ak-preferences';

export const DEFAULT_PREFERENCES = {
  startTab: 'today',
  district: '',
  place: null, // a weather place outside the district list: { name, sub, lat, lon }
  textSize: 'normal', // normal | large | larger (see appearance.js)
};

export function getPreferences() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    return { ...DEFAULT_PREFERENCES, ...(saved && typeof saved === 'object' ? saved : {}) };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(changes) {
  const next = { ...getPreferences(), ...changes };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: the choice just won't outlive this tab.
  }
  return next;
}

export function resetPreferences() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_PREFERENCES };
}
