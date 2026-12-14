import { Calendar, Dices, Images, MessageSquare, Newspaper, Users, Wallet } from 'lucide-react';

export type DashboardTabKey =
  | 'activities'
  | 'hero'
  | 'finances'
  | 'arisan'
  | 'posts'
  | 'members'
  | 'aspirations';

export interface DashboardTabItem {
  key: DashboardTabKey;
  label: string;
  icon: typeof Calendar;
  staffOnly?: boolean;
}

export const DASHBOARD_TABS: DashboardTabItem[] = [
  { key: 'activities', label: 'Kegiatan', icon: Calendar },
  { key: 'hero', label: 'Galeri Hero', icon: Images },
  { key: 'finances', label: 'Kas & Keuangan', icon: Wallet },
  { key: 'arisan', label: 'Arisan & Spinner', icon: Dices },
  { key: 'posts', label: 'Berita & Pengumuman', icon: Newspaper },
  { key: 'members', label: 'Anggota & Profil', icon: Users },
  { key: 'aspirations', label: 'Aspirasi Warga', icon: MessageSquare, staffOnly: true },
];

export const VALID_DASHBOARD_TABS: DashboardTabKey[] = DASHBOARD_TABS.map((t) => t.key);

export const LAST_DASHBOARD_TAB_KEY = 'kt_ardibangun_dashboard_tab';

export function resolveActiveDashboardTab(searchParams: URLSearchParams): DashboardTabKey {
  const fromUrl = searchParams.get('tab') as DashboardTabKey | null;
  if (fromUrl && VALID_DASHBOARD_TABS.includes(fromUrl)) return fromUrl;
  try {
    const fromStorage = window.sessionStorage.getItem(
      LAST_DASHBOARD_TAB_KEY,
    ) as DashboardTabKey | null;
    if (fromStorage && VALID_DASHBOARD_TABS.includes(fromStorage)) return fromStorage;
  } catch {
    // ignore storage errors
  }
  return 'activities';
}
