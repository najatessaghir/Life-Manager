import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { apiRequest } from '@/lib/api/client';
import { createSession, messageFor, type User } from './session';
import { tokenStorage } from './storage';

type Auth = ReturnType<typeof createSession> & {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error?: string;
};
const Context = createContext<Auth | null>(null);
export function useAuth() {
  const auth = useContext(Context);
  if (!auth) throw new Error('Missing AuthProvider');
  return auth;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [session] = useState(() => createSession(apiRequest, tokenStorage, setUser));
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    session.restoreSession().catch(reason => setError(messageFor(reason))).finally(() => setLoading(false));
  }, [session]);
  async function logout() {
    setError(undefined);
    try { await session.logout(); }
    catch { setError('Couldn’t remove the saved session. Please try clearing it again.'); }
  }
  return <Context.Provider value={{ ...session, logout, user, isAuthenticated: !!user, isLoading, error }}>
    {children}
  </Context.Provider>;
}
