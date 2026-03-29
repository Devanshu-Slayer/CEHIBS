import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUser, getToken, saveAuth, clearAuth, isTokenExpired } from '../services/auth';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  /* ── Restore session ───────────────── */
  useEffect(() => {
    const token  = getToken();
    const stored = getUser();

    if (token && stored && !isTokenExpired(token)) {
      setUser(stored);
    } else {
      clearAuth();
    }

    setLoading(false);
  }, []);

  /* ── LOGIN ───────────────── */
  const login = useCallback(async (credentials) => {
    const { data } = await authAPI.login(credentials);

    // 🔥 FIX: backend only returns token
    const token = data.token;

    // TEMP user (since backend doesn't send user yet)
    const userData = {
      email: credentials.email,
      role: inferRole(credentials.email),
      name: credentials.email.split('@')[0],
    };

    saveAuth(token, userData);
    setUser(userData);

    return userData;
  }, []);

  /* ── REGISTER ───────────────── */
  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData);

    // 🔥 FIX: backend returns user (no token)
    const userData = data;

    // auto-login after register (optional)
    const loginRes = await authAPI.login({
      email: formData.email,
      password: formData.password,
    });

    const token = loginRes.data.token;

    saveAuth(token, userData);
    setUser(userData);

    return userData;
  }, []);

  /* ── LOGOUT ───────────────── */
  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  /* ── UPDATE USER ───────────────── */
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const updated = { ...prev, ...partial };
      localStorage.setItem('cehibs_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
      <AuthContext.Provider
          value={{
            user,
            loading,
            login,
            register,
            logout,
            updateUser,
            isAuthenticated: !!user,
          }}
      >
        {children}
      </AuthContext.Provider>
  );
};

/* ── ROLE INFERENCE (TEMP FIX) ───────────────── */
const inferRole = (email) => {
  if (email.includes('driver')) return 'DRIVER';
  if (email.includes('hospital')) return 'HOSPITAL';
  if (email.includes('admin')) return 'ADMIN';
  return 'USER';
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
};

export default useAuth;