// Which screens have a video guide, and which guides each person has already watched.
//
// Files: public/videos/tutorials/<view>-<lang>.mp4 (+ .jpg poster), made with scripts/tutorials.
// "Watched" is kept on this device per user id, so on a shared phone every farmer gets the guides once.
export const TUTORIALS = [
  'today', 'weather', 'crops', 'guide', 'recommendations', 'inventory',
  'assistant', 'issues', 'schemes', 'forum', 'profile', 'settings',
];

const KEY = 'ak-tutorials-seen';
let memory = {}; // private mode: remember for this visit only

function readSeen() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...memory, ...saved } : memory;
  } catch {
    return memory;
  }
}

const listFor = (all, userId) => (Array.isArray(all[userId]) ? all[userId] : []);

export const hasTutorial = (view) => TUTORIALS.includes(view);
export const tutorialSeen = (userId, view) => listFor(readSeen(), userId).includes(view);

export function markTutorialSeen(userId, view) {
  const all = readSeen();
  memory = { ...all, [userId]: [...new Set([...listFor(all, userId), view])] };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Storage full or blocked: `memory` still stops it repeating during this visit.
  }
}
