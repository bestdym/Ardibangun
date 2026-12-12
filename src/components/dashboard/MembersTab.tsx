import { useState, type FormEvent } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { updateMemberRole, updateProfile } from '@/services/dataService';
import type { Profile, UserRole } from '@/types/database';

interface Props {
  profiles: Profile[];
  isAdmin: boolean;
  onRefresh: () => Promise<void>;
}

export function MembersTab({ profiles, isAdmin, onRefresh }: Props) {
  const { profile: myProfile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(myProfile?.full_name ?? '');
  const [phone, setPhone] = useState(myProfile?.phone ?? '');
  const [rtRw, setRtRw] = useState(myProfile?.rt_rw ?? '');
  const [division, setDivision] = useState(myProfile?.division ?? 'Anggota Umum');
  const [bio, setBio] = useState(myProfile?.bio ?? '');
  const [savingSelf, setSavingSelf] = useState(false);
  const [selfMessage, setSelfMessage] = useState<string | null>(null);

  async function handleSaveSelf(e: FormEvent) {
    e.preventDefault();
    if (!myProfile) return;
    setSavingSelf(true);
    setSelfMessage(null);
    try {
      await updateProfile(myProfile.id, {
        full_name: fullName,
        phone: phone || null,
        rt_rw: rtRw || null,
        division: division || 'Anggota Umum',
        bio: bio || null,
      });
      await refreshProfile();
      await onRefresh();
      setSelfMessage('Profil Anda berhasil diperbarui.');
    } catch (err) {
      setSelfMessage(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSavingSelf(false);
    }
  }

  async function handleRoleChange(member: Profile, nextRole: UserRole) {
    await updateMemberRole(
      member.id,
      nextRole,
      member.position || (nextRole === 'anggota' ? 'Anggota' : 'Pengurus'),
      member.division || 'Umum',
    );
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {myProfile && (
        <form
          onSubmit={handleSaveSelf}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="text-base font-bold text-slate-900">Profil Saya</h3>
          <p className="mt-1 text-xs text-slate-500">
            Peran saat ini:{' '}
            <span className="font-semibold uppercase text-emerald-700">{myProfile.role}</span>
          </p>

          {selfMessage && (
            <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {selfMessage}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama Lengkap"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="No. WhatsApp"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={rtRw}
              onChange={(e) => setRtRw(e.target.value)}
              placeholder="RT / RW"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              placeholder="Divisi"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Bio singkat atau minat kegiatan..."
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />

          <button
            type="submit"
            disabled={savingSelf}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingSelf ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            Direktori Anggota ({profiles.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Divisi / Jabatan</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profiles.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{m.full_name}</p>
                    <p className="text-xs text-slate-500">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <p className="font-medium">{m.position || 'Anggota'}</p>
                    <p className="text-slate-500">{m.division || 'Umum'}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.rt_rw || '-'}</td>
                  <td className="px-4 py-3">
                    {isAdmin ? (
                      <select
                        value={m.role}
                        onChange={(e) => handleRoleChange(m, e.target.value as UserRole)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
                      >
                        <option value="anggota">Anggota</option>
                        <option value="pengurus">Pengurus</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                        {m.role}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
