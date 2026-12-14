import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { normalizeUsernameToEmail } from '@/lib/format';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

const LOGIN_DATE_KEY = 'kt_ardibangun_login_date';

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getStoredLoginDate(): string | null {
  try {
    return window.localStorage.getItem(LOGIN_DATE_KEY);
  } catch {
    return null;
  }
}

function setStoredLoginDate(dateKey: string): void {
  try {
    window.localStorage.setItem(LOGIN_DATE_KEY, dateKey);
  } catch {
    // ignore storage errors
  }
}

function clearStoredLoginDate(): void {
  try {
    window.localStorage.removeItem(LOGIN_DATE_KEY);
  } catch {
    // ignore storage errors
  }
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  sessionExpiredNotice: string | null;
  clearSessionExpiredNotice: () => void;
  signIn: (usernameOrEmail: string, password: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);
  const loadedUserIdRef = useRef<string | null>(null);

  const loadProfile = useCallback(
    async (userId: string): Promise<{ data: Profile | null; error: string | null }> => {
      if (!isSupabaseConfigured) return { data: null, error: null };
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        loadedUserIdRef.current = null;
        setProfile(null);
        return { data: null, error: error.message };
      }
      if (data) {
        loadedUserIdRef.current = userId;
        setProfile(data);
        return { data, error: null };
      }
      loadedUserIdRef.current = null;
      setProfile(null);
      return { data: null, error: null };
    },
    [],
  );

  const expireDailySession = useCallback(async (hadPreviousDate: boolean) => {
    clearStoredLoginDate();
    loadedUserIdRef.current = null;
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
    if (hadPreviousDate) {
      setSessionExpiredNotice(
        'Sesi login harian telah berakhir karena berganti hari. Silakan login kembali.',
      );
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const storedDate = getStoredLoginDate();
        if (storedDate !== getLocalDateKey()) {
          await expireDailySession(Boolean(storedDate));
          if (mounted) setLoading(false);
          return;
        }
        setSession(data.session);
        await loadProfile(data.session.user.id);
        if (mounted) setLoading(false);
      } else {
        setSession(null);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession?.user) {
        const storedDate = getStoredLoginDate();
        if (storedDate !== getLocalDateKey()) {
          void expireDailySession(Boolean(storedDate));
          return;
        }
        setSession(nextSession);

        // Do not flip loading=true on token refresh or tab-focus re-validation for the same user,
        // otherwise ProtectedRoute unmounts DashboardPage and resets active state.
        if (loadedUserIdRef.current === nextSession.user.id) {
          return;
        }

        setLoading(true);
        loadProfile(nextSession.user.id).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        loadedUserIdRef.current = null;
        setSession(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [expireDailySession, loadProfile]);

  // Enforce daily re-login if the calendar day changes while tab stays open or returns to focus
  useEffect(() => {
    if (!session?.user || !isSupabaseConfigured) return;

    const checkDayChange = () => {
      const storedDate = getStoredLoginDate();
      if (storedDate !== getLocalDateKey()) {
        void expireDailySession(true);
      }
    };

    const intervalId = window.setInterval(checkDayChange, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDayChange();
      }
    };
    window.addEventListener('focus', checkDayChange);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', checkDayChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [session, expireDailySession]);

  const signIn = useCallback(
    async (usernameOrEmail: string, password: string) => {
      if (!isSupabaseConfigured) {
        return {
          error:
            'Supabase belum dikonfigurasi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.',
        };
      }

      const trimmed = usernameOrEmail.trim();
      if (!trimmed || /\s/.test(trimmed)) {
        return { error: 'Username tidak boleh kosong atau mengandung spasi.' };
      }

      const loginEmail = normalizeUsernameToEmail(trimmed);
      setSessionExpiredNotice(null);
      setStoredLoginDate(getLocalDateKey());

      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
      if (error) {
        clearStoredLoginDate();
        return { error: error.message };
      }

      if (data.user) {
        const { data: userProfile, error: profileError } = await loadProfile(data.user.id);

        if (profileError) {
          clearStoredLoginDate();
          await supabase.auth.signOut();
          setProfile(null);
          return { error: `Gagal memuat profil: ${profileError}` };
        }

        if (!userProfile) {
          clearStoredLoginDate();
          await supabase.auth.signOut();
          setProfile(null);
          return {
            error: `Profil tidak ditemukan untuk User ID ${data.user.id}. Pastikan kolom id di tabel profiles sama dengan User UID di Authentication → Users.`,
          };
        }

        const role = userProfile.role?.trim().toLowerCase();
        if (userProfile.is_active === false) {
          clearStoredLoginDate();
          await supabase.auth.signOut();
          setProfile(null);
          return { error: 'Akun Anda berstatus non-aktif (is_active = false).' };
        }

        if (role !== 'admin' && role !== 'pengurus') {
          clearStoredLoginDate();
          await supabase.auth.signOut();
          setProfile(null);
          return {
            error: `Akses ditolak. Role akun Anda saat ini adalah "${userProfile.role}", bukan admin atau pengurus.`,
          };
        }
      }

      return { error: null };
    },
    [loadProfile],
  );

  const signOut = useCallback(async () => {
    clearStoredLoginDate();
    loadedUserIdRef.current = null;
    setSessionExpiredNotice(null);
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase belum dikonfigurasi.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? error.message : null };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadProfile(session.user.id);
    }
  }, [loadProfile, session]);

  const clearSessionExpiredNotice = useCallback(() => {
    setSessionExpiredNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      isStaff: profile?.role === 'admin' || profile?.role === 'pengurus',
      isAdmin: profile?.role === 'admin',
      sessionExpiredNotice,
      clearSessionExpiredNotice,
      signIn,
      updatePassword,
      signOut,
      refreshProfile,
    }),
    [
      session,
      profile,
      loading,
      sessionExpiredNotice,
      clearSessionExpiredNotice,
      signIn,
      updatePassword,
      signOut,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
