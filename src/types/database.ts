export type UserRole = 'admin' | 'pengurus' | 'anggota';

export type ActivityCategory =
  | 'sosial'
  | 'olahraga'
  | 'kreatif'
  | 'keagamaan'
  | 'lingkungan'
  | 'rapat';

export type ActivityStatus = 'terjadwal' | 'berlangsung' | 'selesai' | 'dibatalkan';

export type ParticipantStatus = 'terdaftar' | 'hadir' | 'batal';

export type FinanceType = 'pemasukan' | 'pengeluaran';

export type FinanceCategory =
  | 'iuran'
  | 'donasi'
  | 'event'
  | 'operasional'
  | 'perlengkapan'
  | 'lainnya';

export type PostCategory = 'pengumuman' | 'berita' | 'artikel' | 'dokumentasi';

export type PostStatus = 'draft' | 'published';

export type AspirationCategory =
  | 'saran'
  | 'kegiatan'
  | 'lingkungan'
  | 'kerjasama'
  | 'lainnya';

export type AspirationStatus = 'baru' | 'diproses' | 'selesai';

export type SiteSetting = {
  key: string;
  bool_value: boolean;
  updated_at: string;
};

export type Member = {
  id: string;
  full_name: string;
  phone: string | null;
  rt_rw: string | null;
  division: string | null;
  position: string | null;
  is_active: boolean;
  joined_at: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ArisanParticipant = {
  id: string;
  full_name: string;
  phone: string | null;
  rt_rw: string | null;
  has_won: boolean;
  won_round: string | null;
  won_at: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ArisanDraw = {
  id: string;
  round_label: string;
  winner_participant_id: string | null;
  winner_name: string;
  winner_rt_rw: string | null;
  amount: number;
  draw_date: string;
  drawn_by: string | null;
  created_at: string;
};

export type HeroSlide = {
  id: string;
  title: string | null;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  division: string | null;
  position: string | null;
  role: UserRole;
  rt_rw: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
  joined_at: string;
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  location: string;
  start_at: string;
  end_at: string | null;
  max_participants: number | null;
  banner_url: string | null;
  status: ActivityStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ActivityParticipant = {
  id: string;
  activity_id: string;
  user_id: string;
  status: ParticipantStatus;
  notes: string | null;
  created_at: string;
};

export type Finance = {
  id: string;
  title: string;
  type: FinanceType;
  category: FinanceCategory;
  amount: number;
  transaction_date: string;
  description: string | null;
  receipt_url: string | null;
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: PostCategory;
  cover_url: string | null;
  status: PostStatus;
  published_at: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Aspiration = {
  id: string;
  sender_name: string;
  sender_contact: string | null;
  subject: string;
  message: string;
  category: AspirationCategory;
  status: AspirationStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; full_name: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      activities: {
        Row: Activity;
        Insert: Omit<Activity, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Omit<Activity, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      activity_participants: {
        Row: ActivityParticipant;
        Insert: Omit<ActivityParticipant, 'id' | 'created_at'> & {
          id?: string;
        };
        Update: Partial<Omit<ActivityParticipant, 'id' | 'created_at'>>;
        Relationships: [];
      };
      finances: {
        Row: Finance;
        Insert: Omit<Finance, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Omit<Finance, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Omit<Post, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      aspirations: {
        Row: Aspiration;
        Insert: Omit<Aspiration, 'id' | 'created_at' | 'updated_at' | 'status' | 'admin_notes'> & {
          id?: string;
          status?: AspirationStatus;
          admin_notes?: string | null;
        };
        Update: Partial<Omit<Aspiration, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSetting;
        Insert: Omit<SiteSetting, 'updated_at'> & { updated_at?: string };
        Update: Partial<SiteSetting>;
        Relationships: [];
      };
      members: {
        Row: Member;
        Insert: Omit<Member, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<Member, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      arisan_participants: {
        Row: ArisanParticipant;
        Insert: Omit<ArisanParticipant, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<ArisanParticipant, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      arisan_draws: {
        Row: ArisanDraw;
        Insert: Omit<ArisanDraw, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Omit<ArisanDraw, 'id' | 'created_at'>>;
        Relationships: [];
      };
      hero_slides: {
        Row: HeroSlide;
        Insert: Omit<HeroSlide, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Omit<HeroSlide, 'id' | 'created_at'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_staff: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
