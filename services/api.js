// Ameer Kisaan API client.
//
// Security model:
//  * The short-lived access token lives only in memory (never localStorage),
//    so injected scripts or other browser profiles cannot lift it from storage.
//  * The refresh token is an HttpOnly, SameSite=Strict cookie set by the API;
//    JavaScript cannot read it at all. It is rotated on every use.
//  * Every cookie-authenticated call sends X-Requested-With, which the API
//    requires as CSRF protection.

const BASE = process.env.REACT_APP_API_BASE || '/api/v1';
const CSRF_HEADER = { 'X-Requested-With': 'ameer-kisaan' };

let accessToken = null;
let currentUser = null;
let refreshInFlight = null;
const listeners = new Set();

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function onSessionChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getCurrentUser() {
  return currentUser;
}

function setSession(token, user) {
  accessToken = token;
  currentUser = user || null;
  listeners.forEach((fn) => fn(user || null));
}

async function parse(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let message = typeof data.detail === 'string' ? data.detail : 'Request failed.';
    if (Array.isArray(data.errors) && data.errors.length) {
      message = data.errors.map((e) => `${e.field || 'input'}: ${e.message}`).join('; ');
    }
    throw new ApiError(message, res.status, data);
  }
  return data;
}

async function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADER,
    })
      .then(parse)
      .then((data) => {
        setSession(data.accessToken, data.user);
        return data;
      })
      .catch((err) => {
        setSession(null, null);
        throw err;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function request(path, { method = 'GET', json, form, auth = true, retry = true } = {}) {
  const headers = { ...CSRF_HEADER };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let body;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form; // browser sets the multipart boundary
  }
  const res = await fetch(`${BASE}${path}`, { method, headers, body, credentials: 'include' });
  if (res.status === 401 && auth && retry) {
    try {
      await refreshSession();
    } catch {
      throw new ApiError('Your session has expired. Please log in again.', 401);
    }
    return request(path, { method, json, form, auth, retry: false });
  }
  return parse(res);
}

// --- Auth -------------------------------------------------------------------
export const authApi = {
  // Which extra ways to sign in are switched on, e.g. { google: true }.
  providers: () => request('/auth/providers', { auth: false }),
  googleUrl: (next) => `${BASE}/auth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`,
  async register(user) {
    return request('/auth/register', { method: 'POST', json: user, auth: false });
  },
  async login(email, password) {
    const data = await request('/auth/login', { method: 'POST', json: { email, password }, auth: false });
    setSession(data.accessToken, data.user);
    return data.user;
  },
  // Called on page load: silently resumes a session from the HttpOnly cookie.
  async restore() {
    try {
      const data = await refreshSession();
      return data.user;
    } catch {
      return null;
    }
  },
  async logout() {
    try {
      await request('/auth/logout', { method: 'POST', auth: false });
    } finally {
      setSession(null, null);
    }
  },
  me: () => request('/users/me'),
  // Push the saved profile into the session so the menu and every screen
  // show the new name/crops straight away.
  async updateMe(changes) {
    const user = await request('/users/me', { method: 'PATCH', json: changes });
    setSession(accessToken, user);
    return user;
  },
  async deleteAccount(password) {
    await request('/users/me/delete', { method: 'POST', json: { password } });
  },
  async changePassword(currentPassword, newPassword) {
    const data = await request('/users/me/password', { method: 'POST', json: { currentPassword, newPassword } });
    setSession(data.accessToken, data.user);
    return data.user;
  },
};

// --- Data -------------------------------------------------------------------
export const inventoryApi = {
  list: () => request('/inventory'),
  create: (item) => request('/inventory', { method: 'POST', json: item }),
  update: (id, item) => request(`/inventory/${encodeURIComponent(id)}`, { method: 'PUT', json: item }),
  remove: (id) => request(`/inventory/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const forumApi = {
  list: (cursor) => request(`/forum/posts?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`),
  create: (text) => request('/forum/posts', { method: 'POST', json: { text } }),
  edit: (id, text) => request(`/forum/posts/${encodeURIComponent(id)}`, { method: 'PUT', json: { text } }),
  remove: (id) => request(`/forum/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  reply: (id, text) => request(`/forum/posts/${encodeURIComponent(id)}/replies`, { method: 'POST', json: { text } }),
  like: (id) => request(`/forum/posts/${encodeURIComponent(id)}/like`, { method: 'POST' }),
  unlike: (id) => request(`/forum/posts/${encodeURIComponent(id)}/like`, { method: 'DELETE' }),
};

export const reportsApi = {
  mine: () => request('/reports'),
  create: ({ crop, category, severity, description, district, photos }) => {
    const form = new FormData();
    form.append('crop', crop);
    form.append('category', category);
    form.append('severity', severity);
    form.append('description', description);
    if (district) form.append('district', district);
    (photos || []).forEach((p) => form.append('photos', p));
    return request('/reports', { method: 'POST', form });
  },
};

// Admin only: the API refuses these with 403 for everyone else.
export const adminApi = {
  // The cursor is "USER#<id>": unencoded, "#" would start a URL fragment and the
  // server would get no cursor, returning the first page forever.
  users: (cursor) => request(`/admin/users?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`),
  updateUser: (id, changes) => request(`/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', json: changes }),
  reports: (status) => request(`/reports/admin?status=${encodeURIComponent(status)}`),
  insights: (day) => request(`/admin/insights${day ? `?day=${encodeURIComponent(day)}` : ''}`),
  insightsHistory: () => request('/admin/insights/history?days=60'),
  updateReport: (ownerId, id, { status, adminNote }) => request(
    `/reports/${encodeURIComponent(ownerId)}/${encodeURIComponent(id)}`,
    { method: 'PATCH', json: { status, adminNote: adminNote || null } },
  ),
};

export const assistantApi = {
  // conversationId continues a chat; null starts a new one (the reply carries its id).
  ask: (question, language = 'en', district = null, conversationId = null) => request('/assistant/ask', {
    method: 'POST',
    json: {
      question, language, ...(district ? { district } : {}), ...(conversationId ? { conversation_id: conversationId } : {}),
    },
  }),
  // One chat's messages, newest first; without an id, the latest chat.
  history: (conversationId = null) => request(
    `/assistant/history${conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ''}`,
  ),
  conversations: () => request('/assistant/conversations'),
  // One saved question and answer in another language; the API keeps the result.
  translate: (messageId, language) => request('/assistant/translate', { method: 'POST', json: { messageId, language } }),
  // Delete one chat (or, without an id, all of them).
  clear: (conversationId = null) => request(
    `/assistant/history${conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ''}`,
    { method: 'DELETE' },
  ),
};

// Crop seasons tracked stage by stage (rules live in the API: app/services/crop_calendar.py).
let calendarCache = null;
export const cropsApi = {
  calendar: () => {
    if (!calendarCache) calendarCache = request('/crops/calendar', { auth: false }).catch((e) => { calendarCache = null; throw e; });
    return calendarCache;
  },
  list: () => request('/crops/cycles'),
  create: (cycle) => request('/crops/cycles', { method: 'POST', json: cycle }),
  update: (id, changes) => request(`/crops/cycles/${encodeURIComponent(id)}`, { method: 'PATCH', json: changes }),
  recordStage: (id, stage, { observedOn, photo, note }) => {
    const form = new FormData();
    form.append('observed_on', observedOn);
    form.append('photo', photo);
    if (note) form.append('note', note);
    return request(`/crops/cycles/${encodeURIComponent(id)}/stages/${encodeURIComponent(stage)}`, { method: 'POST', form });
  },
  removeStage: (id, stage) => request(`/crops/cycles/${encodeURIComponent(id)}/stages/${encodeURIComponent(stage)}`, { method: 'DELETE' }),
  submit: (id) => request(`/crops/cycles/${encodeURIComponent(id)}/submit`, { method: 'POST' }),
  remove: (id) => request(`/crops/cycles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const visionApi = {
  identifyCrop: (file) => {
    const form = new FormData();
    form.append('photo', file);
    return request('/vision/identify-crop', { method: 'POST', form });
  },
};
