import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  demoActivities,
  demoArisanDraws,
  demoArisanParticipants,
  demoAspirations,
  demoFinances,
  demoHeroSlides,
  demoMembers,
  demoPosts,
  demoProfiles,
} from '@/data/demoData';
import type {
  Activity,
  ActivityParticipant,
  ArisanDraw,
  ArisanParticipant,
  Aspiration,
  AspirationStatus,
  Finance,
  HeroSlide,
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
// Site Settings (Transparansi Kas & Arisan Spinner Public Toggle)
// ============================================================================
const PUBLIC_FINANCES_KEY = 'show_public_finances';
const ARISAN_SPINNER_KEY = 'show_arisan_spinner';

function readLocalBoolSetting(key: string, defaultValue: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(`kt_ardibangun_${key}`);
    return raw === null ? defaultValue : raw === 'true';
  } catch {
    return defaultValue;
  }
}

function writeLocalBoolSetting(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(`kt_ardibangun_${key}`, String(value));
  } catch {
    // ignore storage errors
  }
}

async function fetchBoolSiteSetting(key: string, defaultValue: boolean): Promise<boolean> {
  if (!isSupabaseConfigured) {
    return readLocalBoolSetting(key, defaultValue);
  }
  const { data, error } = await supabase
    .from('site_settings')
    .select('bool_value')
    .eq('key', key)
    .maybeSingle();

  if (error || !data) {
    return readLocalBoolSetting(key, defaultValue);
  }
  writeLocalBoolSetting(key, data.bool_value);
  return data.bool_value;
}

async function updateBoolSiteSetting(
  key: string,
  value: boolean,
): Promise<{ savedToDb: boolean; warning?: string }> {
  writeLocalBoolSetting(key, value);
  if (!isSupabaseConfigured) {
    return { savedToDb: false };
  }

  const { error } = await supabase
    .from('site_settings')
    .upsert({ key, bool_value: value }, { onConflict: 'key' });

  if (error) {
    return {
      savedToDb: false,
      warning: `Tersimpan di browser ini saja karena tabel site_settings belum siap (${error.message}).`,
    };
  }
  return { savedToDb: true };
}

export async function fetchShowPublicFinances(): Promise<boolean> {
  return fetchBoolSiteSetting(PUBLIC_FINANCES_KEY, true);
}

export async function updateShowPublicFinances(
  value: boolean,
): Promise<{ savedToDb: boolean; warning?: string }> {
  return updateBoolSiteSetting(PUBLIC_FINANCES_KEY, value);
}

export async function fetchShowArisanSpinner(): Promise<boolean> {
  return fetchBoolSiteSetting(ARISAN_SPINNER_KEY, false);
}

export async function updateShowArisanSpinner(
  value: boolean,
): Promise<{ savedToDb: boolean; warning?: string }> {
  return updateBoolSiteSetting(ARISAN_SPINNER_KEY, value);
}

// ============================================================================
// Arisan & Spinner Undian
// ============================================================================
export async function fetchArisanParticipants(): Promise<ArisanParticipant[]> {
  if (!isSupabaseConfigured) return demoArisanParticipants;
  const { data, error } = await supabase
    .from('arisan_participants')
    .select('*')
    .order('has_won', { ascending: true })
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createArisanParticipant(
  payload: Omit<ArisanParticipant, 'id' | 'created_at' | 'updated_at'>,
): Promise<ArisanParticipant> {
  const { data, error } = await supabase
    .from('arisan_participants')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function importMembersToArisan(
  membersList: Member[],
  existingParticipants: ArisanParticipant[],
  userId: string,
): Promise<number> {
  const existingNames = new Set(
    existingParticipants.map((p) => p.full_name.trim().toLowerCase()),
  );
  const toInsert = membersList
    .filter((m) => m.is_active && !existingNames.has(m.full_name.trim().toLowerCase()))
    .map((m) => ({
      full_name: m.full_name,
      phone: m.phone,
      rt_rw: m.rt_rw,
      has_won: false,
      won_round: null,
      won_at: null,
      is_active: true,
      created_by: userId || null,
    }));

  if (toInsert.length === 0) return 0;
  const { error } = await supabase.from('arisan_participants').insert(toInsert);
  if (error) throw error;
  return toInsert.length;
}

export async function updateArisanParticipant(
  id: string,
  payload: Partial<Omit<ArisanParticipant, 'id' | 'created_at' | 'updated_at'>>,
): Promise<ArisanParticipant> {
  const { data, error } = await supabase
    .from('arisan_participants')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteArisanParticipant(id: string): Promise<void> {
  const { error } = await supabase.from('arisan_participants').delete().eq('id', id);
  if (error) throw error;
}

export async function resetArisanRound(): Promise<void> {
  const { error } = await supabase
    .from('arisan_participants')
    .update({ has_won: false, won_round: null, won_at: null })
    .eq('has_won', true);
  if (error) throw error;
}

export async function fetchArisanDraws(): Promise<ArisanDraw[]> {
  if (!isSupabaseConfigured) return demoArisanDraws;
  const { data, error } = await supabase
    .from('arisan_draws')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function recordArisanWinner(params: {
  participant: ArisanParticipant;
  roundLabel: string;
  amount: number;
  drawnBy: string;
}): Promise<ArisanDraw> {
  const nowIso = new Date().toISOString();
  const { error: updateErr } = await supabase
    .from('arisan_participants')
    .update({
      has_won: true,
      won_round: params.roundLabel,
      won_at: nowIso,
    })
    .eq('id', params.participant.id);
  if (updateErr) throw updateErr;

  const { data, error: drawErr } = await supabase
    .from('arisan_draws')
    .insert({
      round_label: params.roundLabel,
      winner_participant_id: params.participant.id,
      winner_name: params.participant.full_name,
      winner_rt_rw: params.participant.rt_rw,
      amount: Math.max(0, Math.round(params.amount)),
      draw_date: nowIso.slice(0, 10),
      drawn_by: params.drawnBy || null,
    })
    .select()
    .single();
  if (drawErr) throw drawErr;
  return data;
}

export async function deleteArisanDraw(id: string): Promise<void> {
  const { error } = await supabase.from('arisan_draws').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// Media Upload (Supabase Storage bucket: "media")
// ============================================================================
const MEDIA_BUCKET = 'media';
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function uploadMediaImage(
  file: File,
  folder: 'activities' | 'posts' | 'hero',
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

// ============================================================================
// Hero Slides / Galeri Carousel Beranda
// ============================================================================
export async function fetchHeroSlides(onlyActive = true): Promise<HeroSlide[]> {
  if (!isSupabaseConfigured) return demoHeroSlides;
  let query = supabase
    .from('hero_slides')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (onlyActive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function createHeroSlide(
  payload: Omit<HeroSlide, 'id' | 'created_at'>,
): Promise<HeroSlide> {
  const { data, error } = await supabase.from('hero_slides').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateHeroSlide(
  id: string,
  payload: Partial<Omit<HeroSlide, 'id' | 'created_at'>>,
): Promise<HeroSlide> {
  const { data, error } = await supabase
    .from('hero_slides')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteHeroSlide(id: string): Promise<void> {
  const { error } = await supabase.from('hero_slides').delete().eq('id', id);
  if (error) throw error;
}
