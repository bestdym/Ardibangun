import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  demoActivities,
  demoAspirations,
  demoFinances,
  demoMembers,
  demoPosts,
  demoProfiles,
} from '@/data/demoData';
import type {
  Activity,
  ActivityParticipant,
  Aspiration,
  AspirationStatus,
  Finance,
  Member,
  Post,
  Profile,
  UserRole,
} from '@/types/database';

// ============================================================================
// Activities
// ============================================================================
export async function fetchActivities(): Promise<Activity[]> {
  if (!isSupabaseConfigured) return demoActivities;
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('start_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createActivity(
  payload: Omit<Activity, 'id' | 'created_at' | 'updated_at'>,
): Promise<Activity> {
  const { data, error } = await supabase
    .from('activities')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateActivity(
  id: string,
  payload: Partial<Omit<Activity, 'id' | 'created_at' | 'updated_at'>>,
): Promise<Activity> {
  const { data, error } = await supabase
    .from('activities')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteActivity(id: string): Promise<void> {
  const { error } = await supabase.from('activities').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// Activity Participants (RSVP)
// ============================================================================
export async function fetchMyParticipations(userId: string): Promise<ActivityParticipant[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('activity_participants')
    .select('*')
    .eq('user_id', userId);
  if (error) throw error;
  return data ?? [];
}

export async function joinActivity(activityId: string, userId: string, notes?: string): Promise<void> {
  const { error } = await supabase.from('activity_participants').upsert(
    {
      activity_id: activityId,
      user_id: userId,
      status: 'terdaftar',
      notes: notes ?? null,
    },
    { onConflict: 'activity_id,user_id' },
  );
  if (error) throw error;
}

export async function cancelActivityRegistration(activityId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('activity_participants')
    .delete()
    .eq('activity_id', activityId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ============================================================================
// Finances
// ============================================================================
export async function fetchFinances(): Promise<Finance[]> {
  if (!isSupabaseConfigured) return demoFinances;
  const { data, error } = await supabase
    .from('finances')
    .select('*')
    .order('transaction_date', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createFinance(
  payload: Omit<Finance, 'id' | 'created_at' | 'updated_at'>,
): Promise<Finance> {
  const { data, error } = await supabase
    .from('finances')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteFinance(id: string): Promise<void> {
  const { error } = await supabase.from('finances').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// Posts / Berita & Pengumuman
// ============================================================================
export async function fetchPosts(includeDrafts = false): Promise<Post[]> {
  if (!isSupabaseConfigured) {
    return includeDrafts ? demoPosts : demoPosts.filter((p) => p.status === 'published');
  }
  let query = supabase.from('posts').select('*').order('created_at', { ascending: false });
  if (!includeDrafts) {
    query = query.eq('status', 'published');
  }
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function createPost(
  payload: Omit<Post, 'id' | 'created_at' | 'updated_at'>,
): Promise<Post> {
  const { data, error } = await supabase.from('posts').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updatePost(
  id: string,
  payload: Partial<Omit<Post, 'id' | 'created_at' | 'updated_at'>>,
): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// Profiles / Anggota
// ============================================================================
export async function fetchProfiles(): Promise<Profile[]> {
  if (!isSupabaseConfigured) return demoProfiles;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('role', { ascending: true })
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function updateProfile(id: string, payload: Partial<Profile>): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMemberRole(
  id: string,
  role: UserRole,
  position: string,
  division: string,
): Promise<Profile> {
  return updateProfile(id, { role, position, division });
}

// ============================================================================
// Members / Data Anggota Karang Taruna (Non-Login Directory)
// ============================================================================
export async function fetchMembers(): Promise<Member[]> {
  if (!isSupabaseConfigured) return demoMembers;
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createMember(
  payload: Omit<Member, 'id' | 'created_at' | 'updated_at'>,
): Promise<Member> {
  const { data, error } = await supabase.from('members').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateMember(
  id: string,
  payload: Partial<Omit<Member, 'id' | 'created_at' | 'updated_at'>>,
): Promise<Member> {
  const { data, error } = await supabase
    .from('members')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMember(id: string): Promise<void> {
  const { error } = await supabase.from('members').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// Aspirations / Kotak Aspirasi Warga
// ============================================================================
export async function fetchAspirations(): Promise<Aspiration[]> {
  if (!isSupabaseConfigured) return demoAspirations;
  const { data, error } = await supabase
    .from('aspirations')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function submitAspiration(
  payload: Omit<Aspiration, 'id' | 'created_at' | 'updated_at' | 'status' | 'admin_notes'>,
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('aspirations').insert(payload);
  if (error) throw error;
}

export async function updateAspirationStatus(
  id: string,
  status: AspirationStatus,
  adminNotes?: string,
): Promise<Aspiration> {
  const { data, error } = await supabase
    .from('aspirations')
    .update({ status, admin_notes: adminNotes ?? null })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ============================================================================
// Site Settings (Transparansi Kas Public Toggle)
// ============================================================================
const PUBLIC_FINANCES_KEY = 'show_public_finances';
const LOCAL_FINANCES_STORAGE_KEY = 'kt_ardibangun_show_public_finances';

function readLocalFinanceVisibility(): boolean {
  try {
    const raw = window.localStorage.getItem(LOCAL_FINANCES_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

function writeLocalFinanceVisibility(value: boolean): void {
  try {
    window.localStorage.setItem(LOCAL_FINANCES_STORAGE_KEY, String(value));
  } catch {
    // ignore storage errors
  }
}

export async function fetchShowPublicFinances(): Promise<boolean> {
  if (!isSupabaseConfigured) {
    return readLocalFinanceVisibility();
  }
  const { data, error } = await supabase
    .from('site_settings')
    .select('bool_value')
    .eq('key', PUBLIC_FINANCES_KEY)
    .maybeSingle();

  if (error || !data) {
    return readLocalFinanceVisibility();
  }
  writeLocalFinanceVisibility(data.bool_value);
  return data.bool_value;
}

export async function updateShowPublicFinances(
  value: boolean,
): Promise<{ savedToDb: boolean; warning?: string }> {
  writeLocalFinanceVisibility(value);
  if (!isSupabaseConfigured) {
    return { savedToDb: false };
  }

  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: PUBLIC_FINANCES_KEY, bool_value: value }, { onConflict: 'key' });

  if (error) {
    return {
      savedToDb: false,
      warning: `Tersimpan di browser ini saja karena tabel site_settings belum dibuat (${error.message}).`,
    };
  }
  return { savedToDb: true };
}

// ============================================================================
// Media Upload (Supabase Storage bucket: "media")
// ============================================================================
const MEDIA_BUCKET = 'media';
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function uploadMediaImage(
  file: File,
  folder: 'activities' | 'posts',
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase belum dikonfigurasi. Tidak dapat mengunggah foto pada mode preview.');
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, WebP, atau GIF.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  const filePath = `${folder}/${Date.now()}-${baseName || 'foto'}.${ext}`;

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (error) {
    throw new Error(`Gagal mengunggah foto: ${error.message}`);
  }

  const { data: urlData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(data.path);
  return urlData.publicUrl;
}

export async function deleteMediaByUrl(url: string | null): Promise<void> {
  if (!url || !isSupabaseConfigured) return;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return;

  const objectPath = decodeURIComponent(url.slice(idx + marker.length));
  if (!objectPath) return;

  await supabase.storage.from(MEDIA_BUCKET).remove([objectPath]).catch(() => {});
}
