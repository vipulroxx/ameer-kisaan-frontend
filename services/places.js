// Where the weather is for: a Jharkhand district, or any place in the world.
// Search is Open-Meteo's free geocoder (no key). Kept on this device only (see preferences.js).
import { districtName, pick } from '../i18n';
import { getPreferences } from './preferences';

const SEARCH = 'https://geocoding-api.open-meteo.com/v1/search';
// About 1 km: exact enough for a forecast, without storing or sending anyone's exact field.
const round = (n) => Math.round(n * 100) / 100;

const valid = (p) => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;

// { district } or { place: { name, sub, lat, lon } }
export function savedPlace() {
  const { place, district } = getPreferences();
  return valid(place) ? { place } : { district: district || 'Ranchi' };
}

const MINE = { en: 'My location', hi: 'मेरी जगह' };
export const placeName = (where, lang) => (where.place ? where.place.name || pick(MINE, lang) : districtName(where.district, lang));

export async function searchPlaces(text, lang) {
  const res = await fetch(`${SEARCH}?name=${encodeURIComponent(text)}&count=8&language=${encodeURIComponent(lang)}`);
  if (!res.ok) throw new Error(`places ${res.status}`);
  const { results = [] } = await res.json();
  return results.map((r) => ({ name: r.name, sub: [r.admin2, r.admin1, r.country].filter(Boolean).join(', '), lat: round(r.latitude), lon: round(r.longitude) }));
}

export function gpsPlace() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('no gps')); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: round(coords.latitude), lon: round(coords.longitude) }),
      reject, { timeout: 15000, maximumAge: 600000 },
    );
  });
}
