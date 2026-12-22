import { localeOf } from '../i18n';
// Words shared by the crop guide, tracker and recommendations.
export const STATUS = {
  upcoming: { color: 'default', en: 'Upcoming', hi: 'आगे आएगा' },
  due: { color: 'info', en: 'Due now', hi: 'अभी का चरण' },
  overdue: { color: 'error', en: 'Overdue', hi: 'देर हो रही है' },
  on_time: { color: 'success', en: 'On time', hi: 'समय पर' },
  early: { color: 'warning', en: 'Early', hi: 'जल्दी' },
  late: { color: 'warning', en: 'Late', hi: 'देर से' },
  needs_photo_check: { color: 'error', en: 'Photo does not match', hi: 'फ़ोटो मेल नहीं खाती' },
};

export const GROUPS = {
  cereal: { en: 'Cereal', hi: 'अनाज' }, millet: { en: 'Millet', hi: 'मोटा अनाज' }, pulse: { en: 'Pulse', hi: 'दलहन' },
  oilseed: { en: 'Oilseed', hi: 'तिलहन' }, vegetable: { en: 'Vegetable', hi: 'सब्ज़ी' },
};

export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d;
};

export const isoDate = (d) => {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export const todayIso = () => isoDate(new Date());

export const fmtDate = (d, lang) => (typeof d === 'string' ? new Date(`${d}T00:00:00`) : d)
  .toLocaleDateString(localeOf(lang), { day: 'numeric', month: 'short', year: 'numeric' });

export const daysBetween = (fromIso, toIso) => Math.round((new Date(`${toIso}T00:00:00`) - new Date(`${fromIso}T00:00:00`)) / 86400000);

// Mirrors crop_calendar.earliest_allowed: a stage seen before this day is the wrong stage or a wrong sowing date.
export const earliestAllowed = (stage) => Math.max(0, Math.floor(stage.start * 0.6) - 1);

// Sowing months (1–12) for each crop in the Jharkhand calendar, read from its sowing window.
export const SOW_MONTHS = {
  rice: [6, 7], maize: [6, 7], madua: [6, 7], arhar: [6, 7], urad: [7], groundnut: [6, 7],
  wheat: [11, 12], chana: [10, 11], mustard: [10, 11], potato: [10, 11], tomato: [6, 7, 8, 9],
};

// Harvest months: sowing month + the harvest stage's usual days.
export function harvestMonths(crop) {
  const sow = SOW_MONTHS[crop.key] || [];
  const h = crop.stages[crop.stages.length - 1];
  const out = new Set();
  sow.forEach((m) => [h.start, h.end].forEach((d) => out.add(((m - 1 + Math.round((d + 15) / 30)) % 12) + 1)));
  return [...out].filter((m) => !sow.includes(m)).sort((a, b) => a - b);
}

// Days the crop is in the field, e.g. "110–140".
export const fieldDays = (crop) => {
  const h = crop.stages[crop.stages.length - 1];
  return `${h.start}–${h.end}`;
};

export const KIND_COLORS = { sowing: '#8d6e63', germination: '#8bc34a', transplant: '#4caf50', vegetative: '#2e7d32', flowering: '#f9a825', fruiting: '#ef6c00', harvest: '#795548' };
