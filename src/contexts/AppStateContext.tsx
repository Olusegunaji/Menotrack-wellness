import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSettingBool, setSettingBool } from '@/db/settingsRepo';

interface AppStateContextValue {
  loading: boolean;
  onboardingComplete: boolean;
  completeOnboarding: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

const KEY = 'onboarding_complete';

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
    getSettingBool(KEY, false).then((value) => {
      setOnboardingComplete(value);
      setLoading(false);
    });
  }, []);

  const completeOnboarding = async () => {
    await setSettingBool(KEY, true);
    setOnboardingComplete(true);
  };

  return (
    <AppStateContext.Provider value={{ loading, onboardingComplete, completeOnboarding }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
