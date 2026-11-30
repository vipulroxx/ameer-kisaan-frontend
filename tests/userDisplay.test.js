import { initials, memberSince, CROP_OPTIONS } from '../auth/userDisplay';

describe('initials', () => {
  it('uses first and last name', () => expect(initials('Ram Prasad Mahto')).toBe('RM'));
  it('handles a single name', () => expect(initials('sita')).toBe('S'));
  it('collapses extra spaces', () => expect(initials('  ram   kumar ')).toBe('RK'));
  it('falls back for empty input', () => {
    expect(initials('')).toBe('?');
    expect(initials(undefined)).toBe('?');
  });
});

describe('memberSince', () => {
  it('formats month and year', () => expect(memberSince('2026-11-03T10:00:00Z')).toMatch(/November 2026/));
  it('returns null for missing or bad dates', () => {
    expect(memberSince(undefined)).toBeNull();
    expect(memberSince('not-a-date')).toBeNull();
  });
});

it('crop options have no duplicates', () => {
  expect(new Set(CROP_OPTIONS).size).toBe(CROP_OPTIONS.length);
});
