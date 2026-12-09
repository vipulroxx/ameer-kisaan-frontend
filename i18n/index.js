// App-wide language (English / हिन्दी).
//
// One choice, saved on this device, drives the home page, every tab and Kisaan AI.
// Each screen keeps its own `COPY = { en: {...}, hi: {...} }` next to its code and reads
// it with useCopy(COPY); shared words live in COMMON below. A Hindi string that is
// missing falls back to English, never to a blank.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const LANG_KEY = 'ak-lang';
const LEGACY_KEY = 'ak-home-lang'; // the home page's own setting before the whole app was translated
export const LANGUAGES = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];

export const COMMON = {
  en: {
    save: 'Save', cancel: 'Cancel', close: 'Close', edit: 'Edit', delete: 'Delete', add: 'Add', back: 'Back',
    loading: 'Loading…', retry: 'Try again', optional: 'optional', required: 'Required', submit: 'Submit',
    yes: 'Yes', no: 'No', search: 'Search', learnMore: 'Learn more', open: 'Open', send: 'Send',
    district: 'District', chooseDistrict: 'Choose your district', crop: 'Crop', day: 'Day', days: 'days',
    kharif: 'Kharif', rabi: 'Rabi', zaid: 'Zaid (summer)', today: 'Today', language: 'Language',
    nav: { label: 'Main menu', bottom: 'Quick menu', today: 'Today', farm: 'My farm', assistant: 'Kisaan AI', help: 'Help', forum: 'Community', admin: 'Admin' },
    tabs: {
      today: 'Today', weather: 'Weather', crops: 'My crops', guide: 'Crop guide', recommendations: 'Which crop', issues: 'Report a problem',
      assistant: 'Kisaan AI', schemes: 'Schemes', inventory: 'My stock', forum: 'Community Forum', admin: 'Admin',
    },
  },
  hi: {
    save: 'सहेजें', cancel: 'रद्द करें', close: 'बंद करें', edit: 'बदलें', delete: 'हटाएँ', add: 'जोड़ें', back: 'वापस',
    loading: 'लोड हो रहा है…', retry: 'फिर कोशिश करें', optional: 'वैकल्पिक', required: 'ज़रूरी', submit: 'जमा करें',
    yes: 'हाँ', no: 'नहीं', search: 'खोजें', learnMore: 'और जानें', open: 'खोलें', send: 'भेजें',
    district: 'ज़िला', chooseDistrict: 'अपना ज़िला चुनें', crop: 'फसल', day: 'दिन', days: 'दिन',
    kharif: 'खरीफ़', rabi: 'रबी', zaid: 'ज़ायद (गर्मी)', today: 'आज', language: 'भाषा',
    nav: { label: 'मुख्य मेन्यू', bottom: 'नीचे का मेन्यू', today: 'आज', farm: 'मेरा खेत', assistant: 'किसान AI', help: 'मदद', forum: 'चौपाल', admin: 'एडमिन' },
    tabs: {
      today: 'आज', weather: 'मौसम', crops: 'मेरी फसलें', guide: 'फसल गाइड', recommendations: 'कौन सी फसल', issues: 'समस्या बताएँ',
      assistant: 'किसान AI', schemes: 'योजनाएँ', inventory: 'मेरा भंडार', forum: 'किसान चौपाल', admin: 'एडमिन',
    },
  },
};

// Jharkhand's 24 districts with Hindi names (values match the API's district list).
export const DISTRICTS = [
  ['Bokaro', 'बोकारो'], ['Chatra', 'चतरा'], ['Deoghar', 'देवघर'], ['Dhanbad', 'धनबाद'], ['Dumka', 'दुमका'],
  ['East Singhbhum', 'पूर्वी सिंहभूम'], ['Garhwa', 'गढ़वा'], ['Giridih', 'गिरिडीह'], ['Godda', 'गोड्डा'], ['Gumla', 'गुमला'],
  ['Hazaribagh', 'हजारीबाग'], ['Jamtara', 'जामताड़ा'], ['Khunti', 'खूंटी'], ['Koderma', 'कोडरमा'], ['Latehar', 'लातेहार'],
  ['Lohardaga', 'लोहरदगा'], ['Pakur', 'पाकुड़'], ['Palamu', 'पलामू'], ['Ramgarh', 'रामगढ़'], ['Ranchi', 'रांची'],
  ['Sahibganj', 'साहिबगंज'], ['Seraikela Kharsawan', 'सरायकेला खरसावां'], ['Simdega', 'सिमडेगा'],
  ['West Singhbhum', 'पश्चिमी सिंहभूम'],
].map(([value, hi]) => ({ value, en: value, hi }));

export const districtName = (value, lang) => DISTRICTS.find((d) => d.value === value)?.[lang] || value || '';

export function savedLanguage() {
  try {
    const v = window.localStorage.getItem(LANG_KEY) || window.localStorage.getItem(LEGACY_KEY);
    return v === 'en' || v === 'hi' ? v : 'hi';
  } catch {
    return 'hi';
  }
}

function lookup(table, path) {
  return path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), table);
}

// t('key.path', { n: 3 }) with "{n}" placeholders.
export function makeT(copy, lang) {
  return (key, vars) => {
    let s = lookup(copy[lang], key);
    if (s === undefined) s = lookup(copy.en, key);
    if (s === undefined) s = lookup(COMMON[lang], key) ?? lookup(COMMON.en, key);
    if (s === undefined) return key;
    if (typeof s !== 'string' || !vars) return s;
    return s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  };
}

// Pick the right language from an API object like { en: 'Rice', hi: 'धान' }.
export const pick = (obj, lang) => (obj && typeof obj === 'object' ? obj[lang] || obj.en || '' : obj || '');

const LanguageContext = createContext({ lang: 'en', setLang: () => {} });

export function LanguageProvider({ children, initial }) {
  const [lang, setLangState] = useState(() => initial || savedLanguage());
  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
      window.localStorage.setItem(LEGACY_KEY, next);
    } catch {
      // private mode: the choice lasts for this visit only
    }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}

// const { t, lang } = useCopy(COPY)
export function useCopy(copy = { en: {}, hi: {} }) {
  const { lang, setLang } = useLang();
  const t = useMemo(() => makeT(copy, lang), [copy, lang]);
  return { t, lang, setLang };
}
