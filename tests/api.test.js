import { authApi, onSessionChange, getCurrentUser } from '../services/api';

const json = (status, body) => Promise.resolve({ status, ok: status < 400, json: () => Promise.resolve(body) });
const USER = { id: 'u1', username: 'Ram', email: 'ram@example.com', role: 'user' };

beforeEach(() => { global.fetch = jest.fn(); });

it('login stores the user and notifies listeners', async () => {
  const seen = [];
  const off = onSessionChange((u) => seen.push(u));
  fetch.mockReturnValueOnce(json(200, { accessToken: 't1', user: USER }));
  await authApi.login('ram@example.com', 'pw');
  expect(getCurrentUser()).toEqual(USER);
  expect(seen).toEqual([USER]);
  const [url, opts] = fetch.mock.calls[0];
  expect(url).toMatch(/\/auth\/login$/);
  expect(opts.headers['X-Requested-With']).toBe('ameer-kisaan');
  off();
});

it('updateMe sends only the changes and refreshes the session user', async () => {
  fetch.mockReturnValueOnce(json(200, { accessToken: 't1', user: USER }));
  await authApi.login('ram@example.com', 'pw');
  const seen = [];
  const off = onSessionChange((u) => seen.push(u));
  const updated = { ...USER, username: 'Ram Kumar' };
  fetch.mockReturnValueOnce(json(200, updated));
  await authApi.updateMe({ username: 'Ram Kumar' });
  const [url, opts] = fetch.mock.calls[1];
  expect(url).toMatch(/\/users\/me$/);
  expect(opts.method).toBe('PATCH');
  expect(JSON.parse(opts.body)).toEqual({ username: 'Ram Kumar' });
  expect(opts.headers.Authorization).toBe('Bearer t1');
  expect(getCurrentUser().username).toBe('Ram Kumar');
  expect(seen).toEqual([updated]);
  off();
});

it('turns validation errors into a readable message', async () => {
  fetch.mockReturnValueOnce(json(422, { errors: [{ field: 'phoneNumber', message: 'invalid' }] }));
  await expect(authApi.updateMe({ phoneNumber: '1' })).rejects.toThrow('phoneNumber: invalid');
});
