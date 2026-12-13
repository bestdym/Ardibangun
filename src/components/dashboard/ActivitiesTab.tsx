import { useState, type FormEvent } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { ImageUploadField } from '@/components/dashboard/ImageUploadField';
import {
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_STATUS_LABELS,
  formatDateTime,
} from '@/lib/format';
import {
  createActivity,
  deleteActivity,
  deleteMediaByUrl,
  updateActivity,
  uploadMediaImage,
} from '@/services/dataService';
import type { Activity, ActivityCategory, ActivityStatus } from '@/types/database';

interface Props {
  activities: Activity[];
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function ActivitiesTab({ activities, isStaff, userId, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('sosial');
  const [location, setLocation] = useState('');
  const [startAt, setStartAt] = useState('');
  const [description, setDescription] = useState('');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      let bannerUrl: string | null = null;
      if (bannerFile) {
        bannerUrl = await uploadMediaImage(bannerFile, 'activities');
      }

      await createActivity({
        title,
        category,
        location,
        start_at: new Date(startAt).toISOString(),
        end_at: null,
        max_participants: null,
        banner_url: bannerUrl,
        description,
        status: 'terjadwal',
        created_by: userId,
      });
      setTitle('');
      setLocation('');
      setStartAt('');
      setDescription('');
      setBannerFile(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah kegiatan');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: ActivityStatus) {
    await updateActivity(id, { status });
    await onRefresh();
  }

  async function handleDelete(act: Activity) {
    if (!window.confirm('Hapus agenda kegiatan ini?')) return;
    await deleteActivity(act.id);
    await deleteMediaByUrl(act.banner_url);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {isStaff && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarPlus className="h-5 w-5 text-emerald-600" />
            Tambah Agenda Kegiatan Baru
          </h3>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama kegiatan"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ActivityCategory)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
            >
              {Object.entries(ACTIVITY_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Lokasi kegiatan"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="datetime-local"
              required
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi kegiatan..."
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />

          <div className="mt-4">
            <ImageUploadField
              label="Foto / Poster Kegiatan"
              file={bannerFile}
              onChange={setBannerFile}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Kegiatan'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Kegiatan</th>
                <th className="px-4 py-3">Waktu & Lokasi</th>
                <th className="px-4 py-3">Status</th>
                {isStaff && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((act) => (
                <tr key={act.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {act.banner_url && (
                        <img
                          src={act.banner_url}
                          alt={act.title}
                          className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{act.title}</p>
                        <span className="text-xs text-emerald-700">
                          {ACTIVITY_CATEGORY_LABELS[act.category] ?? act.category}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>{formatDateTime(act.start_at)}</p>
                    <p className="text-slate-500">{act.location}</p>
                  </td>
                  <td className="px-4 py-3">
                    {isStaff ? (
                      <select
                        value={act.status}
                        onChange={(e) =>
                          handleStatusChange(act.id, e.target.value as ActivityStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {Object.entries(ACTIVITY_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {ACTIVITY_STATUS_LABELS[act.status] ?? act.status}
                      </span>
                    )}
                  </td>
                  {isStaff && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(act)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
