import STARTS from './timings.json'; // made by scripts/tutorials/timings.py: { screen: { hi: [seconds each sentence starts], en: [...] } }

// Where the sentence playing at `time` in one language starts in another.
export function sameSentence(view, from, to, time) {
  const a = STARTS[view]?.[from];
  const b = STARTS[view]?.[to];
  if (from === to || !a || !b) return time;
  const line = a.filter((s) => s <= time + 0.05).length - 1;
  return line > 0 ? b[line] : 0;
}
