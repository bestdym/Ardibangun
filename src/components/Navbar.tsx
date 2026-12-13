import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Home, LayoutDashboard, LogIn, LogOut, Menu, X } from 'lucide-react';
import {
  DASHBOARD_TABS,
  LAST_DASHBOARD_TAB_KEY,
  resolveActiveDashboardTab,
  type DashboardTabKey,
} from '@/constants/dashboardTabs';
import { useAuth } from '@/contexts/AuthContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { isSupabaseConfigured } from '@/lib/supabase';

export function Navbar() {
  const { user, isStaff, signOut } = useAuth();
  const { showPublicFinances } = useSiteSettings();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isDashboard = location.pathname.startsWith('/dashboard');
  const activeDashboardTab = resolveActiveDashboardTab(searchParams);

  const navLinks = [
    { label: 'Beranda', href: '/#beranda' },
    { label: 'Kegiatan', href: '/#kegiatan' },
    ...(showPublicFinances ? [{ label: 'Transparansi Kas', href: '/#kas' }] : []),
    { label: 'Berita', href: '/#berita' },
    { label: 'Aspirasi', href: '/#aspirasi' },
  ];

  const visibleDashboardTabs = DASHBOARD_TABS.filter((t) => !t.staffOnly || isStaff);

  function handleSelectDashboardTab(tabKey: DashboardTabKey) {
    try {
      window.sessionStorage.setItem(LAST_DASHBOARD_TAB_KEY, tabKey);
    } catch {
      // ignore storage errors
    }
    setOpen(false);
    navigate(`/dashboard?tab=${tabKey}`, { replace: isDashboard });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-center text-xs text-amber-800">
          Mode Preview Aktif — Data contoh ditampilkan. Isi file{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env</code> dengan
          kredensial Supabase Anda untuk mengaktifkan database & autentikasi live.
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="Logo Karang Taruna Ardibangun"
            className="h-10 w-10 rounded-full object-cover shadow-xs ring-1 ring-slate-200"
          />
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              Karang Taruna Ardibangun
            </span>
            <span className="block text-[11px] font-medium text-emerald-700">
              Pemuda Berkarya, Lingkungan Berdaya
            </span>
          </div>
        </Link>

        {!isDashboard && (
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition hover:text-emerald-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        <div className="hidden items-center gap-2.5 md:flex">
          {user && isStaff ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard Pengurus
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
            >
              <LogIn className="h-4 w-4" />
              Login Pengurus
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          {isDashboard && user && isStaff ? (
            <div className="flex flex-col gap-1.5 pb-4">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Menu Dashboard
              </p>
              {visibleDashboardTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeDashboardTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleSelectDashboardTab(tab.key)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          ) : !isDashboard ? (
            <div className="flex flex-col gap-2 pb-4">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </a>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
            {user && isStaff ? (
              <>
                {isDashboard ? (
                  <Link
                    to="/"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
                  >
                    <Home className="h-4 w-4" />
                    Lihat Beranda Publik
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard Pengurus
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white"
              >
                <LogIn className="h-4 w-4" />
                Login Pengurus
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
