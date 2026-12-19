import { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import { tokenStorage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until the saved token is checked

  // After a page reload: if a token is saved, ask the backend who it belongs to.
  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false);
      return;
    }
    authApi.getMe()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  // client.js fires this when the backend answers 401 to a saved token
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const startSession = ({ token, user }) => {
    tokenStorage.set(token);
    setUser(user);
  };

  const value = {
    user,
    loading,
    login: async (data) => startSession(await authApi.login(data)),
    signup: async (data) => startSession(await authApi.signup(data)),
    logout: async () => {
      try {
        await authApi.logout();
      } finally {
        tokenStorage.clear();
        setUser(null);
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
