import { groupAverage, topWithOther } from '../dashboard/WeatherCard';

jest.mock('react-chartjs-2', () => ({ Pie: () => null, Bar: () => null, Line: () => null }));

it('averages rows that share a key', () => {
  const rows = [
    { commodity: 'Rice', avgPrice: 100 }, { commodity: 'Rice', avgPrice: 201 }, { commodity: 'Wheat', avgPrice: 50 },
  ];
  expect(groupAverage(rows, 'commodity')).toEqual([{ name: 'Rice', value: 151 }, { name: 'Wheat', value: 50 }]);
});

it('keeps every slice when there are few', () => {
  const rows = Array.from({ length: 11 }, (_, i) => ({ name: `c${i}`, value: i }));
  const out = topWithOther(rows, 10);
  expect(out).toHaveLength(11);
  expect(out[0].value).toBe(10); // sorted, largest first
  expect(out.find((r) => r.name === 'Other')).toBeUndefined();
});

it('folds the long tail into an averaged "Other" slice', () => {
  const rows = Array.from({ length: 14 }, (_, i) => ({ name: `c${i}`, value: (i + 1) * 10 }));
  const out = topWithOther(rows, 10);
  expect(out).toHaveLength(11);
  expect(out.slice(0, 10).map((r) => r.value)).toEqual([140, 130, 120, 110, 100, 90, 80, 70, 60, 50]);
  expect(out[10]).toEqual({ name: 'Other', value: 25 }); // mean of 40, 30, 20, 10
});

it('does not mutate its input', () => {
  const rows = [{ name: 'a', value: 1 }, { name: 'b', value: 2 }];
  topWithOther(rows, 10);
  expect(rows[0].name).toBe('a');
});
