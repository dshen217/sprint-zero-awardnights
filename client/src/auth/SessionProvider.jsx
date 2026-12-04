// Holds the logged-in user and their token. The token lives in localStorage
// so the session survives a reload; GET /auth/me confirms it is still valid.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/client.js';

const TOKEN_KEY = 'awardnights_token';
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setAccessToken(data.access_token);
    setUser(data.user);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  // On load: restore the session from the saved token, if any.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me(token)
      .then((data) => setUser(data.user))
      .catch(() => signOut())
      .finally(() => setLoading(false));
  }, [signOut]);

  const signIn = useCallback(
    async (email, password) => saveSession(await authApi.login(email, password)),
    [saveSession]
  );

  const signUp = useCallback(
    async (email, password) => saveSession(await authApi.signup(email, password)),
    [saveSession]
  );

  const value = useMemo(
    () => ({
      session: accessToken && user ? { accessToken, user } : null,
      user,
      accessToken,
      loading,
      signIn,
      signUp,
      signOut,
      handleUnauthorized: signOut,
    }),
    [accessToken, user, loading, signIn, signUp, signOut]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
