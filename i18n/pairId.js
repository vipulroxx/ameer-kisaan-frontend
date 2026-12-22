// A short, stable id for one English/Hindi pair (two FNV-1a hashes). CommonJS: scripts/i18n uses it too.
function hash(s, seed) {
  let h = seed;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
const pairId = (en, hi) => { const s = `${en}\u0000${hi}`; return `${hash(s, 2166136261)}${hash(s, 84696351)}`; };
module.exports = { pairId };
