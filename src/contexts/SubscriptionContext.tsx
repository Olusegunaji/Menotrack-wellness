import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PurchasesOffering, PurchasesPackage } from 'react-native-purchases';
import { ENTITLEMENT_ID, FREE_TRIAL_DAYS, OFFERING_ID, REVENUECAT_API_KEYS } from '@/constants/subscription';
import { getSetting, setSetting } from '@/db/settingsRepo';

interface SubscriptionContextValue {
  loading: boolean;
  isPremium: boolean;
  isTrialActive: boolean;
  trialDaysRemaining: number;
  offering: PurchasesOffering | null;
  purchasePackage: (pkg: PurchasesPackage) => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

const TRIAL_START_KEY = 'trial_started_at';
let revenueCatConfigured = false;

async function ensureConfigured() {
  if (revenueCatConfigured) return;
  const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEYS.ios : REVENUECAT_API_KEYS.android;
  try {
    Purchases.configure({ apiKey });
    revenueCatConfigured = true;
  } catch (error) {
    // RevenueCat isn't reachable/configured (e.g. stub keys still in place, or running
    // in an environment without the native module). Premium gating falls back to the
    // local free-trial window so the rest of the app keeps working.
    console.warn('[Subscription] RevenueCat configuration skipped:', error);
  }
}

function computeEntitlement(info: CustomerInfo | null): boolean {
  if (!info) return false;
  return Boolean(info.entitlements.active[ENTITLEMENT_ID]);
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [trialStartedAt, setTrialStartedAt] = useState<string | null>(null);

  const refresh = async () => {
    await ensureConfigured();
    try {
      const info = await Purchases.getCustomerInfo();
      setIsPremium(computeEntitlement(info));
    } catch (error) {
      console.warn('[Subscription] Could not fetch customer info:', error);
    }
    try {
      const offerings = await Purchases.getOfferings();
      setOffering(offerings.all[OFFERING_ID] ?? offerings.current ?? null);
    } catch (error) {
      console.warn('[Subscription] Could not fetch offerings:', error);
    }
  };

  useEffect(() => {
    (async () => {
      let startedAt = await getSetting(TRIAL_START_KEY);
      if (!startedAt) {
        startedAt = new Date().toISOString();
        await setSetting(TRIAL_START_KEY, startedAt);
      }
      setTrialStartedAt(startedAt);
      await refresh();
      setLoading(false);
    })();
  }, []);

  const [trialDaysRemaining, setTrialDaysRemaining] = useState(FREE_TRIAL_DAYS);

  useEffect(() => {
    // Date.now() is impure and can't be called during render; this effect is the
    // sanctioned escape hatch for deriving a wall-clock-based value.
    if (!trialStartedAt) return;
    const elapsedMs = Date.now() - new Date(trialStartedAt).getTime();
    const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTrialDaysRemaining(Math.max(0, Math.ceil(FREE_TRIAL_DAYS - elapsedDays)));
  }, [trialStartedAt]);

  const isTrialActive = trialDaysRemaining > 0;

  const purchasePackage = async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const active = computeEntitlement(customerInfo);
      setIsPremium(active);
      return active;
    } catch (error) {
      console.warn('[Subscription] Purchase failed or was cancelled:', error);
      return false;
    }
  };

  const restorePurchases = async (): Promise<boolean> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      const active = computeEntitlement(customerInfo);
      setIsPremium(active);
      return active;
    } catch (error) {
      console.warn('[Subscription] Restore failed:', error);
      return false;
    }
  };

  const value: SubscriptionContextValue = {
    loading,
    isPremium: isPremium || isTrialActive,
    isTrialActive,
    trialDaysRemaining,
    offering,
    purchasePackage,
    restorePurchases,
    refresh,
  };

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider');
  return ctx;
}
