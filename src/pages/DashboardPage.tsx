import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ActivitiesTab } from '@/components/dashboard/ActivitiesTab';
import { ArisanTab } from '@/components/dashboard/ArisanTab';
import { AspirationsTab } from '@/components/dashboard/AspirationsTab';
import { FinancesTab } from '@/components/dashboard/FinancesTab';
import { HeroSlidesTab } from '@/components/dashboard/HeroSlidesTab';
import { MembersTab } from '@/components/dashboard/MembersTab';
import { PostsTab } from '@/components/dashboard/PostsTab';
import {
  DASHBOARD_TABS,
  LAST_DASHBOARD_TAB_KEY,
  resolveActiveDashboardTab,
  type DashboardTabKey,
} from '@/constants/dashboardTabs';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchActivities,
  fetchArisanDraws,
  fetchArisanParticipants,
  fetchAspirations,
  fetchFinances,
  fetchHeroSlides,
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
  HeroSlide,
  Member,
  Post,
  Profile,
} from '@/types/database';

export function DashboardPage() {
  const { user, profile, isStaff, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = useMemo<DashboardTabKey>(
    () => resolveActiveDashboardTab(searchParams),
    [searchParams],
  );

  const setActiveTab = useCallback(
    (tab: DashboardTabKey) => {
      try {
        window.sessionStorage.setItem(LAST_DASHBOARD_TAB_KEY, tab);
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
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [heroError, setHeroError] = useState<string | null>(null);
  const [aspirations, setAspirations] = useState<Aspiration[]>([]);
  const [loading, setLoading] = useState(true);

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

      try {
        const heroData = await fetchHeroSlides(false);
        setHeroSlides(heroData);
        setHeroError(null);
      } catch (err) {
        setHeroSlides([]);
        setHeroError(err instanceof Error ? err.message : 'Tabel hero_slides belum tersedia');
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

  const visibleTabs = DASHBOARD_TABS.filter((t) => !t.staffOnly || isStaff);
  const currentTab = visibleTabs.find((t) => t.key === activeTab) ?? visibleTabs[0];
  const CurrentTabIcon = currentTab.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
      </div>

      {/* Mobile Active Section Badge (menu switcher lives in Navbar top-right hamburger) */}
      <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-900 md:hidden">
        <CurrentTabIcon className="h-4 w-4 text-emerald-700" />
        <span>Menu: {currentTab.label}</span>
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
            {activeTab === 'hero' && (
              <HeroSlidesTab
                slides={heroSlides}
                heroError={heroError}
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
