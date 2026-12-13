import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  fetchShowArisanSpinner,
  fetchShowPublicFinances,
  updateShowArisanSpinner,
  updateShowPublicFinances,
} from '@/services/dataService';

interface SiteSettingsContextValue {
  showPublicFinances: boolean;
  showArisanSpinner: boolean;
  loadingSettings: boolean;
  togglePublicFinances: (nextValue: boolean) => Promise<{ savedToDb: boolean; warning?: string }>;
  toggleArisanSpinner: (nextValue: boolean) => Promise<{ savedToDb: boolean; warning?: string }>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [showPublicFinances, setShowPublicFinances] = useState(true);
  const [showArisanSpinner, setShowArisanSpinner] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchShowPublicFinances(), fetchShowArisanSpinner()])
      .then(([finVal, arisanVal]) => {
        if (!active) return;
        setShowPublicFinances(finVal);
        setShowArisanSpinner(arisanVal);
      })
      .finally(() => {
        if (active) setLoadingSettings(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const togglePublicFinances = useCallback(async (nextValue: boolean) => {
    setShowPublicFinances(nextValue);
    return updateShowPublicFinances(nextValue);
  }, []);

  const toggleArisanSpinner = useCallback(async (nextValue: boolean) => {
    setShowArisanSpinner(nextValue);
    return updateShowArisanSpinner(nextValue);
  }, []);

  return (
    <SiteSettingsContext.Provider
      value={{
        showPublicFinances,
        showArisanSpinner,
        loadingSettings,
        togglePublicFinances,
        toggleArisanSpinner,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings harus digunakan di dalam SiteSettingsProvider');
  }
  return ctx;
}
