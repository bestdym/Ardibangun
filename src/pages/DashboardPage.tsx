import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Dices, Menu, MessageSquare, Newspaper, Users, Wallet, X } from 'lucide-react';
import { ActivitiesTab } from '@/components/dashboard/ActivitiesTab';
import { ArisanTab } from '@/components/dashboard/ArisanTab';
import { AspirationsTab } from '@/components/dashboard/AspirationsTab';
import { FinancesTab } from '@/components/dashboard/FinancesTab';
import { MembersTab } from '@/components/dashboard/MembersTab';
import { PostsTab } from '@/components/dashboard/PostsTab';
import { useAuth } from '@/contexts/AuthContext';
import { formatRupiah } from '@/lib/format';
import {
  fetchActivities,
  fetchArisanDraws,
  fetchArisanParticipants,
  fetchAspirations,
  fetchFinances,
  fetchMembers,
  fetchPosts,
  fetchProfiles,
} from '@/services/dataService';
import type {
  Activity,
  ArisanDraw,
  ArisanParticipant,
  Aspiration,
  Finance,
  Member,
  Post,
  Profile,
} from '@/types/database';

type TabKey = 'activities' | 'finances' | 'arisan' | 'posts' | 'members' | 'aspirations';
const VALID_TABS: TabKey[] = [
  'activities',
  'finances',
  'arisan',
  'posts',
  'members',
  'aspirations',
];
const LAST_TAB_STORAGE_KEY = 'kt_ardibangun_dashboard_tab';

export function DashboardPage() {
  const { user, profile, isStaff, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = useMemo<TabKey>(() => {
    const fromUrl = searchParams.get('tab') as TabKey | null;
    if (fromUrl && VALID_TABS.includes(fromUrl)) return fromUrl;
    try {
      const fromStorage = window.sessionStorage.getItem(LAST_TAB_STORAGE_KEY) as TabKey | null;
      if (fromStorage && VALID_TABS.includes(fromStorage)) return fromStorage;
    } catch {
      // ignore storage errors
    }
    return 'activities';
  }, [searchParams]);

  const setActiveTab = useCallback(
    (tab: TabKey) => {
      try {
        window.sessionStorage.setItem(LAST_TAB_STORAGE_KEY, tab);
      } catch {
        // ignore storage errors
      }
      setSearchParams({ tab }, { replace: true });
    },
    [setSearchParams],
  );
  const [activities, setActivities] = useState<Activity[]>([]);
  const [finances, setFinances] = useState<Finance[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [arisanParticipants, setArisanParticipants] = useState<ArisanParticipant[]>([]);
  const [arisanDraws, setArisanDraws] = useState<ArisanDraw[]>([]);
  const [arisanError, setArisanError] = useState<string | null>(null);
  const [aspirations, setAspirations] = useState<Aspiration[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [actData, finData, postData, profData] = await Promise.all([
        fetchActivities(),
        fetchFinances(),
        fetchPosts(isStaff),
        fetchProfiles(),
      ]);
      setActivities(actData);
      setFinances(finData);
      setPosts(postData);
      setProfiles(profData);

      try {
        const memData = await fetchMembers();
        setMembers(memData);
        setMembersError(null);
      } catch (err) {
        setMembers([]);
        setMembersError(err instanceof Error ? err.message : 'Tabel members belum tersedia');
      }

      try {
        const [arPartData, arDrawData] = await Promise.all([
          fetchArisanParticipants(),
          fetchArisanDraws(),
        ]);
        setArisanParticipants(arPartData);
        setArisanDraws(arDrawData);
        setArisanError(null);
      } catch (err) {
        setArisanParticipants([]);
        setArisanDraws([]);
        setArisanError(err instanceof Error ? err.message : 'Tabel arisan belum tersedia');
      }

      if (isStaff) {
        const aspData = await fetchAspirations();
        setAspirations(aspData);
      }
    } finally {
      setLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const balance = useMemo(() => {
    return finances.reduce(
      (sum, item) => (item.type === 'pemasukan' ? sum + item.amount : sum - item.amount),
      0,
    );
  }, [finances]);

  const tabs: { key: TabKey; label: string; icon: typeof Calendar; staffOnly?: boolean }[] = [
    { key: 'activities', label: 'Kegiatan', icon: Calendar },
    { key: 'finances', label: 'Kas & Keuangan', icon: Wallet },
    { key: 'arisan', label: 'Arisan & Spinner', icon: Dices },
    { key: 'posts', label: 'Berita & Pengumuman', icon: Newspaper },
    { key: 'members', label: 'Anggota & Profil', icon: Users },
    { key: 'aspirations', label: 'Aspirasi Warga', icon: MessageSquare, staffOnly: true },
  ];

  const visibleTabs = tabs.filter((t) => !t.staffOnly || isStaff);
  const currentTab = visibleTabs.find((t) => t.key === activeTab) ?? visibleTabs[0];
  const CurrentTabIcon = currentTab.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Dashboard {isStaff ? 'Pengurus' : 'Anggota'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Selamat datang, <span className="font-semibold">{profile?.full_name ?? user?.email}</span>{' '}
            • {profile?.position ?? 'Anggota'} ({profile?.role ?? 'anggota'})
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-right">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Saldo Kas Saat Ini
          </span>
          <span className="text-lg font-bold text-emerald-900">{formatRupiah(balance)}</span>
        </div>
      </div>

      {/* Mobile Hamburger Menu for Dashboard Tabs */}
      <div className="mt-6 md:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
        >
          <span className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <CurrentTabIcon className="h-4 w-4" />
            </span>
            <span>{currentTab.label}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            Menu
          </span>
        </button>

        {mobileMenuOpen && (
          <div className="mt-2 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-md">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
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
        )}
      </div>

      {/* Desktop Tabs */}
      <div className="mt-8 hidden flex-wrap gap-2 border-b border-slate-200 pb-3 md:flex">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="mt-6">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Memuat data dashboard...</div>
        ) : (
          <>
            {activeTab === 'activities' && (
              <ActivitiesTab
                activities={activities}
                isStaff={isStaff}
                userId={user?.id ?? ''}
                onRefresh={loadAll}
              />
            )}
            {activeTab === 'finances' && (
              <FinancesTab
                finances={finances}
                isStaff={isStaff}
                userId={user?.id ?? ''}
                onRefresh={loadAll}
              />
            )}
            {activeTab === 'arisan' && (
              <ArisanTab
                participants={arisanParticipants}
                draws={arisanDraws}
                members={members}
                arisanError={arisanError}
                isStaff={isStaff}
                userId={user?.id ?? ''}
                onRefresh={loadAll}
              />
            )}
            {activeTab === 'posts' && (
              <PostsTab
                posts={posts}
                isStaff={isStaff}
                userId={user?.id ?? ''}
                onRefresh={loadAll}
              />
            )}
            {activeTab === 'members' && (
              <MembersTab
                profiles={profiles}
                members={members}
                membersError={membersError}
                isAdmin={isAdmin}
                isStaff={isStaff}
                userId={user?.id ?? ''}
                onRefresh={loadAll}
              />
            )}
            {activeTab === 'aspirations' && isStaff && (
              <AspirationsTab aspirations={aspirations} onRefresh={loadAll} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
