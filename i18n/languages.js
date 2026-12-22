// Every language the app knows about. Only `live` ones are offered to farmers.
//
// Hindi and English are written in the code. Every other language is a file, public/lang/<code>.json,
// made by scripts/i18n/pack.js, which refuses to build one until a native speaker has approved every line.
// `fallback` (Hindi or English) fills any gap: AI replies, videos, or text that has just changed.
const hi = 'hi';
export const ALL_LANGUAGES = [
  { code: 'hi', label: 'हिन्दी', short: 'हिं', locale: 'hi-IN', live: true },
  { code: 'en', label: 'English', short: 'EN', locale: 'en-IN', live: true },
  // Jharkhand
  { code: 'sat', label: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', locale: 'sat-IN', fallback: hi },
  { code: 'unr', label: 'मुण्डारी', english: 'Mundari', locale: 'unr-IN', fallback: hi },
  { code: 'hoc', label: 'हो', english: 'Ho', locale: 'hoc-IN', fallback: hi },
  { code: 'kru', label: 'कुँड़ुख़', english: 'Kurukh', locale: 'kru-IN', fallback: hi },
  { code: 'bn', label: 'বাংলা', english: 'Bengali', locale: 'bn-IN', fallback: hi },
  { code: 'or', label: 'ଓଡ଼ିଆ', english: 'Odia', locale: 'or-IN', fallback: hi },
  { code: 'ur', label: 'اردو', english: 'Urdu', locale: 'ur-IN', fallback: hi, dir: 'rtl' },
];
export const LANGUAGES = ALL_LANGUAGES.filter((l) => l.live);
export const languageOf = (code) => ALL_LANGUAGES.find((l) => l.code === code) || ALL_LANGUAGES[1];
export const localeOf = (code) => languageOf(code).locale;
// The built-in language to use where a translation cannot exist yet: 'hi' or 'en'.
export const baseLang = (code) => languageOf(code).fallback || languageOf(code).code;
