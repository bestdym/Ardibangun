import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Save, ShieldCheck, Trash2, UserCheck, Users, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { formatUsername } from '@/lib/format';
import {
  createMember,
  deleteMember,
  updateMember,
  updateProfile,
} from '@/services/dataService';
import type { Member, Profile, UserRole } from '@/types/database';

interface Props {
  profiles: Profile[];
  members: Member[];
  membersError: string | null;
  isAdmin: boolean;
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function MembersTab({
  profiles,
  members,
  membersError,
  isAdmin,
  isStaff,
  userId,
  onRefresh,
}: Props) {
  const { profile: myProfile, refreshProfile, updatePassword } = useAuth();

  // Self profile edit state (hidden until user clicks "Edit Profil")
  const [editingSelf, setEditingSelf] = useState(false);
  const [selfFullName, setSelfFullName] = useState(myProfile?.full_name ?? '');
  const [selfPhone, setSelfPhone] = useState(myProfile?.phone ?? '');
  const [selfRtRw, setSelfRtRw] = useState(myProfile?.rt_rw ?? '');
  const [selfDivision, setSelfDivision] = useState(myProfile?.division ?? 'Pengurus Inti');
  const [selfPosition, setSelfPosition] = useState(myProfile?.position ?? 'Pengurus');
  const [selfBio, setSelfBio] = useState(myProfile?.bio ?? '');
  const [selfNewPassword, setSelfNewPassword] = useState('');
  const [savingSelf, setSavingSelf] = useState(false);
  const [selfMessage, setSelfMessage] = useState<string | null>(null);
  const [selfError, setSelfError] = useState<string | null>(null);

  // Member (Data Anggota) add/edit state
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberRtRw, setMemberRtRw] = useState('');
  const [memberDivision, setMemberDivision] = useState('Sosial & Lingkungan');
  const [memberPosition, setMemberPosition] = useState('Anggota');
  const [memberJoinedAt, setMemberJoinedAt] = useState(new Date().toISOString().slice(0, 10));
  const [memberActive, setMemberActive] = useState(true);
  const [savingMember, setSavingMember] = useState(false);
  const [memberMsg, setMemberMsg] = useState<string | null>(null);

  // Staff profile edit state (Admin editing a profile row)
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [staffPosition, setStaffPosition] = useState('');
  const [staffDivision, setStaffDivision] = useState('');
  const [staffRole, setStaffRole] = useState<UserRole>('pengurus');
  const [savingStaff, setSavingStaff] = useState(false);

  function openSelfEdit() {
    if (!myProfile) return;
    setSelfFullName(myProfile.full_name);
    setSelfPhone(myProfile.phone ?? '');
    setSelfRtRw(myProfile.rt_rw ?? '');
    setSelfDivision(myProfile.division ?? '');
    setSelfPosition(myProfile.position ?? '');
    setSelfBio(myProfile.bio ?? '');
    setSelfNewPassword('');
    setSelfMessage(null);
    setSelfError(null);
    setEditingSelf(true);
  }

  async function handleSaveSelf(e: FormEvent) {
    e.preventDefault();
    if (!myProfile) return;
    setSavingSelf(true);
    setSelfMessage(null);
    setSelfError(null);
    try {
      if (selfNewPassword.trim()) {
        if (selfNewPassword.trim().length < 6) {
          setSelfError('Kata sandi baru minimal 6 karakter.');
          setSavingSelf(false);
          return;
        }
        const pwRes = await updatePassword(selfNewPassword.trim());
        if (pwRes.error) {
          setSelfError(`Gagal mengubah kata sandi: ${pwRes.error}`);
          setSavingSelf(false);
          return;
        }
      }

      await updateProfile(myProfile.id, {
        full_name: selfFullName,
        phone: selfPhone || null,
        rt_rw: selfRtRw || null,
        division: selfDivision || null,
        position: selfPosition || null,
        bio: selfBio || null,
      });
      await refreshProfile();
      await onRefresh();
      setEditingSelf(false);
      setSelfNewPassword('');
      setSelfMessage(
        selfNewPassword.trim()
          ? 'Profil dan kata sandi Anda berhasil diperbarui.'
          : 'Profil Anda berhasil diperbarui.',
      );
    } catch (err) {
      setSelfError(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSavingSelf(false);
    }
  }

  function openAddMember() {
    setEditingMemberId(null);
    setMemberName('');
    setMemberPhone('');
    setMemberRtRw('');
    setMemberDivision('Sosial & Lingkungan');
    setMemberPosition('Anggota');
    setMemberJoinedAt(new Date().toISOString().slice(0, 10));
    setMemberActive(true);
    setMemberMsg(null);
    setMemberFormOpen(true);
  }

  function openEditMember(m: Member) {
    setEditingMemberId(m.id);
    setMemberName(m.full_name);
    setMemberPhone(m.phone ?? '');
    setMemberRtRw(m.rt_rw ?? '');
    setMemberDivision(m.division ?? '');
    setMemberPosition(m.position ?? 'Anggota');
    setMemberJoinedAt(m.joined_at);
    setMemberActive(m.is_active);
    setMemberMsg(null);
    setMemberFormOpen(true);
  }

  async function handleSaveMember(e: FormEvent) {
    e.preventDefault();
    setSavingMember(true);
    setMemberMsg(null);
    try {
      if (editingMemberId) {
        await updateMember(editingMemberId, {
          full_name: memberName,
          phone: memberPhone || null,
          rt_rw: memberRtRw || null,
          division: memberDivision || null,
          position: memberPosition || 'Anggota',
          joined_at: memberJoinedAt,
          is_active: memberActive,
        });
      } else {
        await createMember({
          full_name: memberName,
          phone: memberPhone || null,
          rt_rw: memberRtRw || null,
          division: memberDivision || null,
          position: memberPosition || 'Anggota',
          joined_at: memberJoinedAt,
          is_active: memberActive,
          notes: null,
          created_by: userId || null,
        });
      }
      setMemberFormOpen(false);
      setEditingMemberId(null);
      await onRefresh();
    } catch (err) {
      setMemberMsg(err instanceof Error ? err.message : 'Gagal menyimpan data anggota.');
    } finally {
      setSavingMember(false);
    }
  }

  async function handleDeleteMember(m: Member) {
    if (!window.confirm(`Hapus anggota "${m.full_name}" dari daftar?`)) return;
    await deleteMember(m.id);
    await onRefresh();
  }

  function openEditProfile(p: Profile) {
    setEditingProfileId(p.id);
    setStaffPosition(p.position ?? 'Pengurus');
    setStaffDivision(p.division ?? 'Umum');
    setStaffRole(p.role);
  }

  async function handleSaveProfileAccess(p: Profile) {
    setSavingStaff(true);
    try {
      await updateProfile(p.id, {
        position: staffPosition || 'Pengurus',
        division: staffDivision || 'Umum',
        role: staffRole,
      });
      setEditingProfileId(null);
      await onRefresh();
    } finally {
      setSavingStaff(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Profil Saya (Ringkas + Tombol Edit + Ganti Kata Sandi) */}
      {myProfile && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-base font-bold text-white">
                {myProfile.full_name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    Profil Saya: {myProfile.full_name}
                  </h3>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                    {myProfile.role}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  {myProfile.position || 'Pengurus'} • {myProfile.division || 'Umum'}
                  {myProfile.rt_rw ? ` • ${myProfile.rt_rw}` : ''}
                  {myProfile.phone ? ` • ${myProfile.phone}` : ''}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Username login:{' '}
                  <span className="font-semibold text-slate-700">
                    {formatUsername(myProfile.email)}
                  </span>
                </p>
              </div>
            </div>

            {!editingSelf && (
              <button
                type="button"
                onClick={openSelfEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Profil & Sandi
              </button>
            )}
          </div>

          {selfMessage && (
            <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {selfMessage}
            </p>
          )}
          {selfError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {selfError}
            </p>
          )}

          {editingSelf && (
            <form onSubmit={handleSaveSelf} className="mt-5 border-t border-slate-100 pt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={selfFullName}
                  onChange={(e) => setSelfFullName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  value={selfPhone}
                  onChange={(e) => setSelfPhone(e.target.value)}
                  placeholder="No. WhatsApp"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  value={selfPosition}
                  onChange={(e) => setSelfPosition(e.target.value)}
                  placeholder="Jabatan (misal: Ketua / Sekretaris)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  value={selfDivision}
                  onChange={(e) => setSelfDivision(e.target.value)}
                  placeholder="Divisi"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  value={selfRtRw}
                  onChange={(e) => setSelfRtRw(e.target.value)}
                  placeholder="RT / RW"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
                <input
                  type="password"
                  value={selfNewPassword}
                  onChange={(e) => setSelfNewPassword(e.target.value)}
                  placeholder="Kata Sandi Baru (min. 6 karakter, opsional)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <textarea
                rows={2}
                value={selfBio}
                onChange={(e) => setSelfBio(e.target.value)}
                placeholder="Bio singkat..."
                className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={savingSelf}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingSelf ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSelf(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                  Batal
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 2. Akun Pengurus & Admin (Hak Akses Login Dashboard) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            Akun Pengurus & Admin ({profiles.length})
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Untuk menambah akun login baru (misal username <code className="rounded bg-slate-100 px-1">dimas</code>), buat user di{' '}
            <strong>Supabase → Authentication → Users</strong> dengan email{' '}
            <code className="rounded bg-slate-100 px-1">dimas@ardibangun.org</code>, lalu atur role-nya di sini.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Username / Nama</th>
                <th className="px-4 py-3">Jabatan / Divisi</th>
                <th className="px-4 py-3">Role Akses</th>
                {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profiles.map((p) => {
                const isEditing = editingProfileId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{p.full_name}</p>
                      <p className="text-xs text-slate-500">@{formatUsername(p.email)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {isEditing ? (
                        <div className="flex flex-col gap-1.5 sm:flex-row">
                          <input
                            type="text"
                            value={staffPosition}
                            onChange={(e) => setStaffPosition(e.target.value)}
                            placeholder="Jabatan"
                            className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={staffDivision}
                            onChange={(e) => setStaffDivision(e.target.value)}
                            placeholder="Divisi"
                            className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                          />
                        </div>
                      ) : (
                        <>
                          <p className="font-medium">{p.position || 'Pengurus'}</p>
                          <p className="text-slate-500">{p.division || 'Umum'}</p>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <select
                          value={staffRole}
                          onChange={(e) => setStaffRole(e.target.value as UserRole)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <option value="anggota">Nonaktif (Anggota)</option>
                          <option value="pengurus">Pengurus</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                          <UserCheck className="h-3 w-3" />
                          {p.role}
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={savingStaff}
                              onClick={() => handleSaveProfileAccess(p)}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProfileId(null)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openEditProfile(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Data Anggota Karang Taruna (Tambah, Edit, Hapus) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-5 w-5 text-emerald-600" />
              Data Anggota Karang Taruna ({members.length})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Pendataan anggota pemuda Ardibangun (tidak memerlukan akun login).
            </p>
          </div>

          {isStaff && !memberFormOpen && (
            <button
              type="button"
              onClick={openAddMember}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Anggota
            </button>
          )}
        </div>

        {membersError && (
          <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-xs text-amber-800">
            Tabel <code>public.members</code> belum siap ({membersError}). Jalankan SQL pembuatan
            tabel <code>members</code> di Supabase SQL Editor.
          </div>
        )}

        {memberMsg && (
          <div className="border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-700">
            {memberMsg}
          </div>
        )}

        {isStaff && memberFormOpen && (
          <form
            onSubmit={handleSaveMember}
            className="border-b border-slate-200 bg-slate-50/80 p-5"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {editingMemberId ? 'Edit Data Anggota' : 'Tambah Anggota Baru'}
              </h4>
              <button
                type="button"
                onClick={() => setMemberFormOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                type="text"
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Nama Lengkap *"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={memberPhone}
                onChange={(e) => setMemberPhone(e.target.value)}
                placeholder="No. WhatsApp"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={memberRtRw}
                onChange={(e) => setMemberRtRw(e.target.value)}
                placeholder="RT / RW (misal: RT 02 / RW 03)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={memberDivision}
                onChange={(e) => setMemberDivision(e.target.value)}
                placeholder="Divisi"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={memberPosition}
                onChange={(e) => setMemberPosition(e.target.value)}
                placeholder="Jabatan (misal: Anggota)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="date"
                value={memberJoinedAt}
                onChange={(e) => setMemberJoinedAt(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={memberActive}
                  onChange={(e) => setMemberActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                Anggota Aktif
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMemberFormOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingMember}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingMember
                    ? 'Menyimpan...'
                    : editingMemberId
                      ? 'Simpan Perubahan'
                      : 'Simpan Anggota'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Divisi / Jabatan</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Status</th>
                {isStaff && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={isStaff ? 5 : 4} className="px-4 py-8 text-center text-xs text-slate-500">
                    Belum ada data anggota. Klik tombol <strong>+ Tambah Anggota</strong> untuk
                    menambahkan.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.full_name}</p>
                      <p className="text-xs text-slate-500">{m.phone || '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{m.position || 'Anggota'}</p>
                      <p className="text-slate-500">{m.division || 'Umum'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{m.rt_rw || '-'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          m.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {m.is_active ? 'Aktif' : 'Non-Aktif'}
                      </span>
                    </td>
                    {isStaff && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditMember(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMember(m)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
