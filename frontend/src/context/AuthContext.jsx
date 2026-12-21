import { useNavigate } from 'react-router-dom';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { tokenStore } from '../api/tokenStore';
import { UNAUTHORIZED_EVENT } from '../api/axios';
import { authService } from '../services/authService';
import { normalizeProfile, profileService } from '../services/profileService';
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
  const [profile, setProfileState] = useState(null);
  // loading | ready | error
  const [status, setStatus] = useState(token ? 'loading' : 'ready');
  const [bootError, setBootError] = useState(null);
  const timer = useRef(null);
  const profileRef = useRef(null);
  const lastFetchedRef = useRef(0);
  const inFlightRef = useRef(null);

  const setProfile = useCallback((next) => {
    if (typeof next !== 'function') {
      profileRef.current = next;
      lastFetchedRef.current = next ? Date.now() : 0;
    }
    setProfileState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      profileRef.current = resolved;
      lastFetchedRef.current = resolved ? Date.now() : 0;
      return resolved;
    });
  }, []);

  const clearSession = useCallback(() => {
    clearTimeout(timer.current);
    tokenStore.clear();
    companyService.clearCache();
    profileRef.current = null;
    lastFetchedRef.current = 0;
    inFlightRef.current = null;
    setToken(null);
    setProfileState(null);
    setBootError(null);
    setStatus('ready');
  }, []);

  // User-initiated sign-out: clear the session and land on the public landing page.
  const logout = useCallback(() => {
    clearSession();
    navigate('/', { replace: true });
  }, [clearSession, navigate]);

  // `initial` is true only while restoring a saved session, so sign-in forms are not unmounted mid-request.
  // `maxAgeMs` lets views like Dashboard reuse a profile that was fetched seconds earlier.
  const loadProfile = useCallback(
    async ({ initial = false, maxAgeMs = 0 } = {}) => {
      if (maxAgeMs > 0 && profileRef.current && Date.now() - lastFetchedRef.current < maxAgeMs) {
        return profileRef.current;
      }

      if (inFlightRef.current) {
        return inFlightRef.current;
      }

      if (initial) {
        setStatus('loading');
        setBootError(null);
      }

      const promise = (async () => {
        try {
          const p = await profileService.me();
          profileRef.current = p;
          lastFetchedRef.current = Date.now();
          setProfileState(p);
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
        } finally {
          inFlightRef.current = null;
        }
      })();

      inFlightRef.current = promise;
      return promise;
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
    async (authResult) => {
      const jwt = typeof authResult === 'string' ? authResult : authResult?.token;
      const incomingProfile = typeof authResult === 'object' ? authResult?.profile : null;

      tokenStore.set(jwt);
      setToken(jwt);

      if (incomingProfile) {
        const normalized = normalizeProfile(incomingProfile);
        setProfile(normalized);
        setBootError(null);
        setStatus('ready');
        return normalized;
      }

      return loadProfile();
    },
    [loadProfile, setProfile],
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
      reloadProfile: (opts) => loadProfile(opts),
    }),
    [token, profile, status, bootError, login, register, logout, setProfile, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
