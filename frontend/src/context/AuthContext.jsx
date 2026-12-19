import { useNavigate } from 'react-router-dom';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { tokenStore } from '../api/tokenStore';
import { UNAUTHORIZED_EVENT } from '../api/axios';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { companyService } from '../services/companyService';
import { getTokenExpiry, isTokenExpired } from '../utils/jwt';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => {
    const t = tokenStore.get();
    if (t && isTokenExpired(t)) {
      tokenStore.clear();
      return null;
    }
    return t;
  });
  const [profile, setProfile] = useState(null);
  // loading | ready | error
  const [status, setStatus] = useState(token ? 'loading' : 'ready');
  const [bootError, setBootError] = useState(null);
  const timer = useRef(null);

  const clearSession = useCallback(() => {
    clearTimeout(timer.current);
    tokenStore.clear();
    companyService.clearCache();
    setToken(null);
    setProfile(null);
    setBootError(null);
    setStatus('ready');
  }, []);

  // User-initiated sign-out: clear the session and land on the public landing page.
  const logout = useCallback(() => {
    clearSession();
    navigate('/', { replace: true });
  }, [clearSession, navigate]);

  // `initial` is true only while restoring a saved session, so sign-in forms are not unmounted mid-request.
  const loadProfile = useCallback(
    async ({ initial = false } = {}) => {
      if (initial) {
        setStatus('loading');
        setBootError(null);
      }
      try {
        const p = await profileService.me();
        setProfile(p);
        setStatus('ready');
        return p;
      } catch (err) {
        if (err.response || err.sessionExpired) {
          // The server answered but rejected the token / user: the session is no good.
          clearSession();
        } else if (initial) {
          setBootError(err.parsed?.message || 'Unable to reach the server.');
          setStatus('error');
        }
        throw err;
      }
    },
    [clearSession],
  );

  // Restore the session on first load
  useEffect(() => {
    if (token && !profile) loadProfile({ initial: true }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global 401 handling + automatic sign-out when the JWT expires
  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [clearSession]);

  useEffect(() => {
    clearTimeout(timer.current);
    if (!token) return undefined;
    const exp = getTokenExpiry(token);
    if (exp) {
      const ms = Math.min(exp - Date.now(), 2 ** 31 - 1);
      timer.current = setTimeout(clearSession, Math.max(ms, 0));
    }
    return () => clearTimeout(timer.current);
  }, [token, clearSession]);

  const establish = useCallback(
    async (jwt) => {
      tokenStore.set(jwt);
      setToken(jwt);
      return loadProfile();
    },
    [loadProfile],
  );

  const login = useCallback(async (credentials) => establish(await authService.login(credentials)), [establish]);
  const register = useCallback(async (data) => establish(await authService.register(data)), [establish]);

  const value = useMemo(
    () => ({
      token,
      profile,
      role: profile?.role || null,
      isAuthenticated: Boolean(token),
      isCandidate: profile?.role === 'CANDIDATE',
      isEmployer: profile?.role === 'EMPLOYER',
      status,
      bootError,
      login,
      register,
      logout,
      setProfile,
      retryBoot: () => loadProfile({ initial: true }).catch(() => {}),
      reloadProfile: () => loadProfile(),
    }),
    [token, profile, status, bootError, login, register, logout, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
