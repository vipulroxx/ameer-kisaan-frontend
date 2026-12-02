import { recommend, SUITABILITY } from '../dashboard/CropRecommendation';
import { farmAdvisories } from '../dashboard/WeatherCard';
import { RULES, verhoeffOk, formatAadhaar, passwordChecks } from '../utils/validators';
import { validateItem } from '../ecommerce/InventoryManagement';
import { makeT, pick, districtName } from '../i18n';

jest.mock('react-chartjs-2', () => ({ Bar: () => null, Line: () => null }));

const crop = (key, season, end = 120, group = 'cereal') => ({ key, season, group, stages: [{ start: end - 10, end }] });

describe('crop recommendation', () => {
  const crops = [crop('rice', 'kharif'), crop('madua', 'kharif', 100, 'millet'), crop('arhar', 'kharif', 200, 'pulse'), crop('wheat', 'rabi')];
  it('only suggests crops for the season that suit the land', () => {
    const r = recommend(crops, { season: 'kharif', land: 'lowland', water: 'rainfed', ph: 'unknown', goal: 'food' });
    expect(r.map((x) => x.crop.key)).toEqual(['rice']); // madua and arhar do not grow on don land
  });
  it('favours acid-tolerant crops on acidic upland', () => {
    const r = recommend(crops, { season: 'kharif', land: 'upland', water: 'rainfed', ph: 'acidic', goal: 'food' });
    expect(r[0].crop.key).toBe('madua');
    expect(r.every((x) => x.pct <= 100)).toBe(true);
  });
  it('does not suggest wheat without irrigation', () => {
    expect(recommend(crops, { season: 'rabi', land: 'medium', water: 'rainfed', ph: 'neutral', goal: 'food' })).toEqual([]);
  });
  it('covers every calendar crop', () => {
    ['rice', 'maize', 'madua', 'arhar', 'urad', 'groundnut', 'wheat', 'chana', 'mustard', 'potato', 'tomato']
      .forEach((k) => expect(SUITABILITY[k]).toBeDefined());
  });
});

describe('weather advisories', () => {
  const t = (k, v) => `${k}${v ? JSON.stringify(v) : ''}`;
  const hours = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const base = (over = {}) => ({
    current: { temperature_2m: 25, relative_humidity_2m: 60 },
    hourly: {
      time: hours(48, (i) => `2026-12-02T${String(i % 24).padStart(2, '0')}:00`.replace(/T(\d\d)/, (m, h) => `T${h}`)).map((x, i) => (i < 24 ? x : x.replace('12-02', '12-03'))),
      wind_speed_10m: hours(48, () => 5), precipitation_probability: hours(48, () => 0), precipitation: hours(48, () => 0),
    },
    daily: {
      time: hours(7, (i) => `2026-12-0${i + 2}`), precipitation_sum: hours(7, () => 1),
      temperature_2m_max: hours(7, () => 28), temperature_2m_min: hours(7, () => 12),
    },
    ...over,
  });
  const now = new Date('2026-12-02T05:00');
  it('finds a spraying window on a calm dry day', () => {
    expect(farmAdvisories(base(), t, 'en', now)[0].text).toMatch(/^adv\.spray/);
  });
  it('warns about heavy rain, frost and fungus', () => {
    const w = base();
    w.daily.precipitation_sum[2] = 40;
    w.daily.temperature_2m_min[3] = 3;
    w.current.relative_humidity_2m = 90;
    const texts = farmAdvisories(w, t, 'en', now).map((a) => a.text).join(' ');
    expect(texts).toMatch(/adv\.heavyRain/);
    expect(texts).toMatch(/adv\.frost/);
    expect(texts).toMatch(/adv\.fungus/);
  });
  it('says not to spray when it is windy all day', () => {
    const w = base();
    w.hourly.wind_speed_10m = w.hourly.wind_speed_10m.map(() => 25);
    expect(farmAdvisories(w, t, 'en', now)[0].text).toBe('adv.noSpray');
  });
});

describe('form validators (same rules as the API)', () => {
  it('checks Aadhaar format, repeats and the Verhoeff digit', () => {
    expect(RULES.aadharId('2345-6789-0182')).toBe('');
    expect(RULES.aadharId('2345-6789-0172')).toBe('aadhaarCheck');
    expect(RULES.aadharId('1234-5678-9012')).toBe('aadhaarFormat');
    expect(RULES.aadharId('2222-6789-0182')).toBe('aadhaarRepeat');
    expect(verhoeffOk('234567890182')).toBe(true);
    expect(formatAadhaar('2345 6789 0182 99')).toBe('2345-6789-0182');
  });
  it('checks PAN, Farmer ID and phone', () => {
    expect(RULES.panCardNumber('ABCPE1234F')).toBe('');
    expect(RULES.panCardNumber('ABCXE1234F')).toBe('pan');
    expect(RULES.farmId('12345678901')).toBe('');
    expect(RULES.farmId('JH12345678')).toBe('');
    expect(RULES.farmId('12345')).toBe('farmId');
    expect(RULES.phoneNumber('+91 9876543210')).toBe('');
    expect(RULES.phoneNumber('5876543210')).toBe('phone');
  });
  it('password checks mirror the server', () => {
    expect(passwordChecks('green-fields-2026', 'ram@x.com')).toEqual({ length: true, lettersNumbers: true, notEmail: true });
    expect(passwordChecks('ram-fields-2026', 'ram@x.com').notEmail).toBe(false);
  });
  it('inventory items need a name, positive quantity and no future harvest', () => {
    const ok = { productName: 'Paddy', variety: 'MTU', quantity: '1', price: '0', harvestDate: '' };
    expect(validateItem(ok)).toEqual({});
    expect(validateItem({ ...ok, quantity: '0', harvestDate: '2999-01-01' })).toEqual({ quantity: 'quantity', harvestDate: 'future' });
  });
});

describe('i18n', () => {
  const copy = { en: { hi: 'Hello {name}', only: 'English only' }, hi: { hi: 'नमस्ते {name}' } };
  it('translates with placeholders and falls back to English, then common words', () => {
    expect(makeT(copy, 'hi')('hi', { name: 'सीता' })).toBe('नमस्ते सीता');
    expect(makeT(copy, 'hi')('only')).toBe('English only');
    expect(makeT(copy, 'hi')('save')).toBe('सहेजें');
    expect(makeT(copy, 'hi')('tabs.assistant')).toBe('किसान AI');
    expect(makeT(copy, 'en')('missing.key')).toBe('missing.key');
  });
  it('picks API text and district names', () => {
    expect(pick({ en: 'Rice', hi: 'धान' }, 'hi')).toBe('धान');
    expect(pick({ en: 'Rice' }, 'hi')).toBe('Rice');
    expect(districtName('Ranchi', 'hi')).toBe('रांची');
  });
});
