// Theme (light / dark / follow the phone) and text size.
// The colour scheme is stored by MUI itself ('mui-mode' in localStorage) and applied as
// <html data-color-scheme="…">; public/appearance.js applies both before React loads, so
// there is no white flash for dark-mode users. Text size scales the root font size, and
// every MUI size is in rem, so the whole app grows with it.
import { useColorScheme } from '@mui/material/styles';
import { getPreferences, savePreferences } from './preferences';

export const TEXT_SIZES = { normal: '100%', large: '112.5%', larger: '125%' };

export function applyTextSize(size = getPreferences().textSize) {
  document.documentElement.style.fontSize = TEXT_SIZES[size] || TEXT_SIZES.normal;
}

export function setTextSize(size) {
  savePreferences({ textSize: size });
  applyTextSize(size);
}

// { mode: 'system' | 'light' | 'dark', isDark, setMode }
export function useAppearance() {
  const { mode, systemMode, setMode } = useColorScheme();
  const current = mode || 'system';
  const resolved = current === 'system' ? systemMode : current;
  return { mode: current, isDark: resolved === 'dark', setMode };
}
