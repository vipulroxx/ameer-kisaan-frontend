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
  .toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const daysBetween = (fromIso, toIso) => Math.round((new Date(`${toIso}T00:00:00`) - new Date(`${fromIso}T00:00:00`)) / 86400000);

// Mirrors crop_calendar.earliest_allowed: a stage seen before this day is the wrong stage or a wrong sowing date.
export const earliestAllowed = (stage) => Math.max(0, Math.floor(stage.start * 0.6) - 1);
