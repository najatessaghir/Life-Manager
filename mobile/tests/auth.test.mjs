import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, validate, messageFor } from '../src/features/auth/session.ts';

const account = { email: 'alex@example.org', name: 'Alex', id: 'user-id' };
const credentials = { email: account.email, password: 'a test phrase' };
const pair = { access_token: 'first', refresh_token: 'original' };
const rotated = { access_token: 'second', refresh_token: 'renewed' };
const unauthorized = { status: 401 };

function fixture(responses, stored = null) {
  const calls = [];
  const state = { stored, user: null };
  const session = createSession(async (path, options) => {
    calls.push([path, options.body ? JSON.parse(options.body) : options.headers.get('Authorization')]);
    assert.ok(responses.length, 'unexpected request');
    const next = responses.shift();
    if (next?.status) throw next;
    return next;
  }, {
    read: async () => state.stored,
    save: async value => { state.stored = value; },
    clear: async () => { state.stored = null; },
  }, user => { state.user = user; });
  return { session, calls, state };
}

test('registration signs in, stores only tokens and fetches the user', async () => {
  const { session, calls, state } = fixture([account, pair, account]);
  const input = { ...credentials, name: account.name };
  await session.register({ ...input, confirm: credentials.password });
  assert.deepEqual(calls, [['/auth/register', input], ['/auth/login', credentials], ['/users/me', 'Bearer first']]);
  assert.deepEqual(state, { user: account, stored: pair });
});

test('login, restore and logout control access to tabs', async () => {
  const first = fixture([pair, account]);
  await first.session.login(credentials);
  const { session, calls, state } = fixture([account], first.state.stored);
  await session.restoreSession();
  assert.deepEqual(calls, [['/users/me', 'Bearer first']]);
  assert.deepEqual(state.user, account);
  await session.logout();
  await session.restoreSession();
  assert.deepEqual(state, { stored: null, user: null });
  assert.equal(calls.length, 1);
});

test('invalid credentials and duplicate registration get safe messages', async () => {
  const { session, state } = fixture([unauthorized, { status: 409 }]);
  await assert.rejects(session.login(credentials), e => /incorrect/.test(messageFor(e)));
  await assert.rejects(session.register({ ...credentials, name: 'Alex' }), e => /already registered/.test(messageFor(e)));
  assert.equal(state.stored, null);
});

test('simultaneous failures share one refresh and retry with the new token', async () => {
  const { session, calls } = fixture([account, unauthorized, unauthorized, rotated, account, account], pair);
  await session.restoreSession();
  await Promise.all([session.authenticatedRequest('/users/me'), session.authenticatedRequest('/users/me')]);
  assert.equal(calls.filter(([path]) => path === '/auth/refresh').length, 1);
  assert.deepEqual(calls.slice(-2).map(([, header]) => header), ['Bearer second', 'Bearer second']);
});

test('logout prevents a pending refresh from restoring tokens', async () => {
  const pending = Promise.withResolvers();
  const { session, calls, state } = fixture([account, unauthorized, pending.promise], pair);
  await session.restoreSession();
  const request = session.authenticatedRequest('/users/me');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.at(-1)[0], '/auth/refresh');
  await session.logout();
  pending.resolve(rotated);
  await assert.rejects(request, /expired/);
  assert.deepEqual(state, { stored: null, user: null });
});

test('expired access rotates both tokens and retries once', async () => {
  const { session, calls, state } = fixture([unauthorized, rotated, account], pair);
  await session.restoreSession();
  assert.deepEqual(calls, [['/users/me', 'Bearer first'], ['/auth/refresh', { refresh_token: 'original' }], ['/users/me', 'Bearer second']]);
  assert.deepEqual(state, { user: account, stored: rotated });
});

for (const responses of [[unauthorized], [rotated, unauthorized], [{}]]) {
  test('failed renewal clears session without looping: ' + JSON.stringify(responses), async () => {
    const { session, calls, state } = fixture([account, unauthorized, ...responses], pair);
    await session.restoreSession();
    await assert.rejects(session.authenticatedRequest('/users/me'));
    assert.deepEqual(state, { stored: null, user: null });
    assert.equal(calls.length, responses.length + 2);
  });
}

test('rejects malformed responses and validates registration fields', async () => {
  const { session, state } = fixture([{}, pair, {}]);
  await assert.rejects(session.login(credentials), /unexpected/);
  assert.equal(state.stored, null);
  await assert.rejects(session.login(credentials), /unexpected/);
  assert.equal(state.user, null);
  const fields = { name: 'Alex', confirm: credentials.password };
  assert.equal(validate(credentials, fields), undefined);
  assert.match(validate({ ...credentials, email: 'abc' }), /email/);
  assert.match(validate(credentials, { ...fields, name: ' ' }), /name/);
  assert.match(validate({ ...credentials, password: 'short' }, fields), /12/);
  assert.match(validate(credentials, { ...fields, confirm: '' }), /match/);
});
