import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchShowPublicFinances, updateShowPublicFinances } from '@/services/dataService';

interface SiteSettingsContextValue {
  showPublicFinances: boolean;
  loadingSettings: boolean;
  togglePublicFinances: (nextValue: boolean) => Promise<{ savedToDb: boolean; warning?: string }>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [showPublicFinances, setShowPublicFinances] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    let active = true;
    fetchShowPublicFinances()
      .then((val) => {
        if (active) setShowPublicFinances(val);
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

  return (
    <SiteSettingsContext.Provider
      value={{ showPublicFinances, loadingSettings, togglePublicFinances }}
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
