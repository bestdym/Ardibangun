import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ImagePlus, Images, Trash2 } from 'lucide-react';
import { ImageUploadField } from '@/components/dashboard/ImageUploadField';
import {
  createHeroSlide,
  deleteHeroSlide,
  deleteMediaByUrl,
  updateHeroSlide,
  uploadMediaImage,
} from '@/services/dataService';
import type { HeroSlide } from '@/types/database';

interface Props {
  slides: HeroSlide[];
  heroError: string | null;
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function HeroSlidesTab({ slides, heroError, isStaff, userId, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!photoFile) {
      setError('Silakan pilih foto terlebih dahulu.');
      return;
    }

    setSaving(true);
    try {
      const imageUrl = await uploadMediaImage(photoFile, 'hero');
      await createHeroSlide({
        title: title.trim() || null,
        image_url: imageUrl,
        sort_order: Number(sortOrder) || 0,
        is_active: true,
        created_by: userId || null,
      });
      setTitle('');
      setSortOrder(String(slides.length + 1));
      setPhotoFile(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah foto carousel.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(slide: HeroSlide) {
    await updateHeroSlide(slide.id, { is_active: !slide.is_active });
    await onRefresh();
  }

  async function handleDelete(slide: HeroSlide) {
    if (!window.confirm('Hapus foto ini dari carousel halaman utama?')) return;
    await deleteHeroSlide(slide.id);
    await deleteMediaByUrl(slide.image_url);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {heroError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          Tabel <code>public.hero_slides</code> belum tersedia di Supabase ({heroError}). Jalankan
          SQL pembuatan tabel <code>hero_slides</code> di Supabase SQL Editor.
        </div>
      )}

      {isStaff && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ImagePlus className="h-5 w-5 text-emerald-600" />
            Tambah Foto Carousel Halaman Utama
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Foto yang berstatus <strong>Tampil</strong> akan bergantian otomatis setiap 3 detik di
            bagian atas beranda.
          </p>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Keterangan foto (opsional, misal: Kerja Bakti)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 sm:col-span-2"
            />
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="Urutan (0, 1, 2...)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div className="mt-4">
            <ImageUploadField
              label="Pilih Foto Kegiatan *"
              file={photoFile}
              onChange={setPhotoFile}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Mengunggah...' : 'Simpan Foto Carousel'}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Images className="h-5 w-5 text-emerald-600" />
          Daftar Foto Carousel ({slides.length})
        </h3>

        {slides.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
            Belum ada foto galeri Hero. Tambahkan foto di form atas untuk mengaktifkan carousel
            kegiatan di halaman utama.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {slides.map((slide) => (
              <div
                key={slide.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-200">
                    <img
                      src={slide.image_url}
                      alt={slide.title || 'Slide kegiatan'}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                        slide.is_active
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800/80 text-slate-200'
                      }`}
                    >
                      {slide.is_active ? 'Tampil' : 'Disembunyikan'}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {slide.title || 'Tanpa keterangan'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">Urutan: {slide.sort_order}</p>
                  </div>
                </div>

                {isStaff && (
                  <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(slide)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {slide.is_active ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Sembunyikan
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Tampilkan
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(slide)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
