// Small helpers shared by the account menu, Profile and Settings.

export const CROP_OPTIONS = [
  'Wheat', 'Rice', 'Maize', 'Barley', 'Cotton', 'Sugarcane', 'Soybean', 'Mustard', 'Groundnut',
  'Pigeon Pea', 'Chickpea', 'Lentil', 'Potato', 'Tomato', 'Onion', 'Chilli', 'Banana', 'Papaya',
  'Mango', 'Apple', 'Grapes', 'Pomegranate', 'Guava', 'Coconut', 'Coffee', 'Tea',
];

export function initials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function memberSince(createdAt) {
  const d = createdAt ? new Date(createdAt) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}
