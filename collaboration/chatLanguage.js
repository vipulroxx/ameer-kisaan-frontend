import { useEffect, useRef, useState } from 'react';
import { assistantApi } from '../services/api';

const LETTERS = { hi: '\\u0900-\\u0963\\u0966-\\u097f', bn: '\\u0980-\\u09ff' };
const words = (s, letters) => (s.match(new RegExp(`[${letters}]{2,}`, 'g')) || []).length;

// The language of a text, by script (same rule as the API's languages.language_of).
export function languageOfText(text) {
  const s = String(text || '').replace(/\[[^\]]*\]/g, ' ');
  const [code, n] = Object.keys(LETTERS).map((c) => [c, words(s, LETTERS[c])]).sort((a, b) => b[1] - a[1])[0];
  return n && n * 2 >= words(s, 'A-Za-z') ? code : 'en';
}

// Keeps an open chat in `lang`, newest message first, one request at a time.
// `messages` hold the original text and the saved message's `id`. Returns view(m) and what to tell the farmer.
export function useChatLanguage(messages, lang, paused) {
  const [done, setDone] = useState({}); // { id: { hi: { question, answer, followUps } } }
  const [refused, setRefused] = useState({}); // { 'id:hi': true }: no safe translation, so the original stays
  const [problem, setProblem] = useState(null); // { lang, text }: the AI is busy or used up; stop asking
  const [originals, setOriginals] = useState({}); // messages the farmer chose to see as written
  const [turn, setTurn] = useState(0);
  const working = useRef(false);

  const translated = (m) => done[m.id]?.[lang] || m.translations?.[lang];
  const foreign = (m) => [m.text, ...(m.followUps || [])].some((x) => x && languageOfText(x) !== lang);
  const waiting = problem?.lang === lang || paused ? [] : messages.filter((m) => m.id && foreign(m) && !translated(m) && !refused[`${m.id}:${lang}`]);
  const next = waiting.length ? waiting[waiting.length - 1].id : null;

  useEffect(() => {
    if (!next || working.current) return;
    working.current = true;
    assistantApi.translate(next, lang)
      .then((r) => setDone((d) => ({ ...d, [next]: { ...d[next], [lang]: r } })))
      .catch((e) => {
        if (e?.status === 422 || e?.status === 404) setRefused((r) => ({ ...r, [`${next}:${lang}`]: true }));
        else setProblem({ lang, text: e?.message || '' });
      })
      .finally(() => { working.current = false; setTurn((n) => n + 1); });
  }, [next, lang, turn]);

  const view = (m) => {
    const tr = m.id && foreign(m) ? translated(m) : null;
    if (!tr) return { text: m.text, followUps: m.followUps, state: !m.id || !foreign(m) ? 'same' : refused[`${m.id}:${lang}`] ? 'refused' : waiting.includes(m) ? 'waiting' : 'same' };
    if (originals[m.id]) return { text: m.text, followUps: m.followUps, state: 'original' };
    return { text: m.role === 'user' ? tr.question : tr.answer, followUps: tr.followUps, state: 'translated' };
  };
  return {
    view,
    problem: problem?.lang === lang ? problem.text : '',
    retry: () => setProblem(null),
    toggleOriginal: (id) => setOriginals((o) => ({ ...o, [id]: !o[id] })),
  };
}
