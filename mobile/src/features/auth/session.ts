export type User = { id: string; email: string; name: string | null };
export type Credentials = { email: string; password: string };
export type Tokens = { access_token: string; refresh_token: string };
export type Storage = {
  read(): Promise<unknown>;
  save(tokens: Tokens): Promise<void>;
  clear(): Promise<void>;
};
type Request = (path: string, options?: RequestInit) => Promise<unknown>;

class AuthError extends Error {}
function status(error: unknown) {
  return error && typeof error === 'object' && 'status' in error ? error.status : undefined;
}
export function messageFor(error: unknown) {
  if (error instanceof AuthError) return error.message;
  switch (status(error)) {
    case 401: return 'Email or password is incorrect.';
    case 409: return 'This email is already registered. Try logging in.';
    case 422: return 'Check your email and password requirements and try again.';
    default: return 'Couldn’t reach Life Manager. Check your connection and try again.';
  }
}

export function validate({ email, password }: Credentials, registration?: { name: string; confirm: string }) {
  if (registration && (!registration.name.trim() || Array.from(registration.name.trim()).length > 100))
    return 'Enter a name of up to 100 characters.';
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim())) return 'Enter a valid email address.';
  if (!password.trim()) return 'Enter your password.';
  const length = Array.from(password).length;
  if (length > 256 || (registration && length < 12))
    return registration ? 'Use 12 to 256 characters for your password.' : 'Password exceeds 256 characters.';
  if (registration && registration.confirm !== password) return 'Passwords don’t match.';
}

function invalid(): never {
  throw new AuthError('Life Manager returned an unexpected response. Please try again.');
}
function nonempty(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim();
}
function parseUser(value: unknown): User {
  const user = value as Partial<User> | null;
  if (!nonempty(user?.id) || !nonempty(user.email) || !(user.name === null || nonempty(user.name))) return invalid();
  return { id: user.id, name: user.name, email: user.email };
}
function parseTokens(value: unknown): Tokens {
  const pair = value as Partial<Tokens> | null;
  if (!nonempty(pair?.access_token) || !nonempty(pair.refresh_token)) return invalid();
  return { access_token: pair.access_token, refresh_token: pair.refresh_token };
}

export function createSession(request: Request, storage: Storage, publish: (user: User | null) => void) {
  let tokens: Tokens | null = null;
  let refreshing: Promise<void> | undefined;
  let generation = 0;
  const expired = () => new AuthError('Your session expired. Please log in again.');
  const post = (path: string, body: object) => request(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });

  async function logout() {
    generation++;
    tokens = null;
    refreshing = undefined;
    publish(null);
    await storage.clear();
  }

  async function save(value: unknown, version: number) {
    if (version !== generation) throw expired();
    const pair = parseTokens(value);
    await storage.save(pair);
    if (version !== generation) throw expired();
    tokens = pair;
  }

  async function refresh(pair: Tokens, version: number) {
    try {
      await save(await post('/auth/refresh', { refresh_token: pair.refresh_token }), version);
    } catch (error) {
      if (version === generation) await logout();
      throw status(error) === 401 ? expired() : error;
    }
  }

  async function authenticatedRequest(path: string, options: RequestInit = {}) {
    const version = generation;
    const original = tokens;
    if (!original) throw expired();
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!tokens || version !== generation) throw expired();
      const headers = new Headers(options.headers);
      headers.set('Authorization', 'Bearer ' + tokens.access_token);
      try {
        const data = await request(path, { ...options, headers });
        if (version !== generation) throw expired();
        return data;
      } catch (error) {
        if (status(error) !== 401 || version !== generation) throw error;
        if (attempt) {
          await logout();
          throw expired();
        }
        if (tokens === original) {
          refreshing ??= refresh(original, version).finally(() => {
            if (version === generation) refreshing = undefined;
          });
          await refreshing;
        }
      }
    }
    throw expired();
  }

  async function loadUser() {
    const version = generation;
    const user = parseUser(await authenticatedRequest('/users/me'));
    if (version === generation) publish(user);
  }

  async function login({ email, password }: Credentials) {
    const version = generation;
    await save(await post('/auth/login', { email: email.trim(), password }), version);
    await loadUser();
  }
  async function register({ name, email, password }: Credentials & { name: string }) {
    parseUser(await post('/auth/register', { name: name.trim(), email: email.trim(), password }));
    try {
      await login({ email, password });
    } catch {
      throw new AuthError('Account created. Please log in to finish signing in.');
    }
  }
  async function restoreSession() {
    const stored = await storage.read();
    if (stored === null) return;
    try {
      tokens = parseTokens(stored);
    } catch {
      await logout();
      return;
    }
    await loadUser();
  }
  return { login, register, logout, restoreSession, authenticatedRequest };
}
