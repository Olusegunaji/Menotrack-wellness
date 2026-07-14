import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { getSettingBool, setSettingBool } from '@/db/settingsRepo';

interface AuthLockContextValue {
  loading: boolean;
  lockEnabled: boolean;
  isUnlocked: boolean;
  setLockEnabled: (enabled: boolean) => Promise<void>;
  authenticate: () => Promise<boolean>;
  lockNow: () => void;
}

const AuthLockContext = createContext<AuthLockContextValue | undefined>(undefined);

const KEY = 'app_lock_enabled';

export function AuthLockProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [lockEnabled, setLockEnabledState] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    getSettingBool(KEY, false).then((value) => {
      setLockEnabledState(value);
      setIsUnlocked(!value);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (appState.current.match(/active/) && next.match(/inactive|background/) && lockEnabled) {
        setIsUnlocked(false);
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, [lockEnabled]);

  const setLockEnabled = async (enabled: boolean) => {
    await setSettingBool(KEY, enabled);
    setLockEnabledState(enabled);
    if (!enabled) setIsUnlocked(true);
  };

  const authenticate = async (): Promise<boolean> => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hasHardware || !isEnrolled) {
      // No biometrics configured on this device; fail safe by allowing access
      // rather than locking the user out of their own health data.
      setIsUnlocked(true);
      return true;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock MenoTrack',
      fallbackLabel: 'Use passcode',
    });
    if (result.success) {
      setIsUnlocked(true);
      return true;
    }
    return false;
  };

  const lockNow = () => {
    if (lockEnabled) setIsUnlocked(false);
  };

  return (
    <AuthLockContext.Provider
      value={{ loading, lockEnabled, isUnlocked, setLockEnabled, authenticate, lockNow }}
    >
      {children}
    </AuthLockContext.Provider>
  );
}

export function useAuthLock(): AuthLockContextValue {
  const ctx = useContext(AuthLockContext);
  if (!ctx) throw new Error('useAuthLock must be used within AuthLockProvider');
  return ctx;
}
