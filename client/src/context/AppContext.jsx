import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AppContext = createContext(null);

const STORAGE_KEY = 'leetpulse_active_username';

export function AppProvider({ children }) {
  const [username, setUsernameState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'vaibhavvvv7';
    } catch {
      return 'vaibhavvvv7';
    }
  });
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [health, setHealth] = useState(null);
  const [dueCount, setDueCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [optimizerDraft, setOptimizerDraft] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshHealth = useCallback(async () => {
    try {
      const res = await api.getHealth();
      setHealth(res.data);
    } catch {
      setHealth(null);
    }
  }, []);

  const refreshDueCount = useCallback(async (targetUser) => {
    try {
      const res = await api.getRevisions(targetUser || username);
      setDueCount(res.meta?.dueCount ?? 0);
    } catch {
      // Ignore silently in badge refresh
    }
  }, [username]);

  const loadProfile = useCallback(
    async (targetUser, options = {}) => {
      const clean = (targetUser || '').trim().toLowerCase();
      if (!clean) return;
      setProfileLoading(true);
      setProfileError(null);
      try {
        const res = await api.getProfile(clean, options);
        setProfile(res.data);
        setUsernameState(clean);
        try {
          localStorage.setItem(STORAGE_KEY, clean);
        } catch {
          // Ignore storage quota issues
        }
        await refreshDueCount(clean);
        return res.data;
      } catch (err) {
        setProfileError(err.message);
        showToast(err.message, 'error');
        return null;
      } finally {
        setProfileLoading(false);
      }
    },
    [refreshDueCount, showToast]
  );

  useEffect(() => {
    refreshHealth();
    loadProfile(username);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveToRevisionQueue = useCallback(
    async (itemPayload) => {
      try {
        const res = await api.createRevision({
          username,
          ...itemPayload,
        });
        await refreshDueCount(username);
        showToast(`Saved "${itemPayload.title}" to Revision Queue`);
        return res.data;
      } catch (err) {
        showToast(err.message, 'error');
        throw err;
      }
    },
    [username, refreshDueCount, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        username,
        profile,
        profileLoading,
        profileError,
        health,
        dueCount,
        toast,
        optimizerDraft,
        setOptimizerDraft,
        loadProfile,
        refreshHealth,
        refreshDueCount,
        saveToRevisionQueue,
        showToast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
