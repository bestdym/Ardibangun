import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  Dices,
  MapPin,
  MessageSquarePlus,
  Newspaper,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { HeroCarousel, type CarouselSlideItem } from '@/components/HeroCarousel';
import { ArisanSpinnerModal } from '@/components/arisan/ArisanSpinnerModal';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import {
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_STATUS_LABELS,
  ASPIRATION_CATEGORY_LABELS,
  FINANCE_CATEGORY_LABELS,
  formatDate,
  formatDateTime,
  formatRupiah,
  POST_CATEGORY_LABELS,
} from '@/lib/format';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  fetchActivities,
  fetchFinances,
  fetchHeroSlides,
  fetchPosts,
  submitAspiration,
} from '@/services/dataService';
import type {
  Activity,
  AspirationCategory,
  Finance,
  HeroSlide,
  Post,
} from '@/types/database';

export function HomePage() {
  const { showPublicFinances, showArisanSpinner } = useSiteSettings();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [finances, setFinances] = useState<Finance[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [arisanModalOpen, setArisanModalOpen] = useState(false);

  // Aspiration form state
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<AspirationCategory>('saran');
  const [message, setMessage] = useState('');
  const [aspirationSending, setAspirationSending] = useState(false);
  const [aspirationDone, setAspirationDone] = useState<string | null>(null);
  const [aspirationError, setAspirationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [actData, finData, postData, slidesData] = await Promise.all([
          fetchActivities(),
          showPublicFinances ? fetchFinances() : Promise.resolve([]),
          fetchPosts(false),
          fetchHeroSlides(true).catch(() => []),
        ]);
        if (!active) return;
        setActivities(actData);
        setFinances(finData);
        setPosts(postData);
        setHeroSlides(slidesData);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [showPublicFinances]);

  const financeSummary = useMemo(() => {
    const income = finances
      .filter((f) => f.type === 'pemasukan')
      .reduce((acc, f) => acc + f.amount, 0);
    const expense = finances
      .filter((f) => f.type === 'pengeluaran')
      .reduce((acc, f) => acc + f.amount, 0);
    return { income, expense, balance: income - expense };
  }, [finances]);

  const upcomingActivities = useMemo(
    () => activities.filter((a) => a.status !== 'dibatalkan').slice(0, 6),
    [activities],
  );

  const carouselSlides = useMemo<CarouselSlideItem[]>(() => {
    if (heroSlides.length > 0) {
      return heroSlides.map((s) => ({ id: s.id, title: s.title, image_url: s.image_url }));
    }
    return activities
      .filter((a): a is Activity & { banner_url: string } => Boolean(a.banner_url))
      .slice(0, 6)
      .map((a) => ({ id: a.id, title: a.title, image_url: a.banner_url }));
  }, [heroSlides, activities]);

  async function handleAspirationSubmit(e: FormEvent) {
    e.preventDefault();
    setAspirationError(null);
    setAspirationDone(null);
    setAspirationSending(true);
    try {
      await submitAspiration({
        sender_name: senderName,
        sender_contact: senderContact || null,
        subject,
        category,
        message,
      });
      setSenderName('');
      setSenderContact('');
      setSubject('');
      setMessage('');
      setAspirationDone(
        isSupabaseConfigured
          ? 'Terima kasih! Aspirasi Anda telah tercatat dan akan ditinjau pengurus.'
          : 'Mode Preview: Form aspirasi berfungsi baik. Hubungkan Supabase untuk menyimpan data secara permanen.',
      );
    } catch (err) {
      setAspirationError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim aspirasi.',
      );
    } finally {
      setAspirationSending(false);
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-200 ring-1 ring-emerald-400/30">
                <Sparkles className="h-3.5 w-3.5" />
                Portal Resmi Pemuda Ardibangun
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Karang Taruna Ardibangun
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-emerald-100/90">
                Ekosistem digital kolaborasi pemuda Ardibangun untuk menggerakkan kegiatan sosial,
                olahraga, ekonomi kreatif, transparansi kas organisasi, dan aspirasi warga secara
                terbuka.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#kegiatan"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
                >
                  Lihat Agenda Kegiatan
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#aspirasi"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-800/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700/50"
                >
                  Kirim Aspirasi Warga
                </a>
                {showArisanSpinner && (
                  <button
                    type="button"
                    onClick={() => setArisanModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-amber-300"
                  >
                    <Dices className="h-4 w-4" />
                    Buka Spinner Arisan
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroCarousel slides={carouselSlides} />
            </div>
          </div>

          {/* Quick Stats */}
          <div
            className={`mt-14 grid gap-4 sm:grid-cols-2 ${
              showPublicFinances ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
            }`}
          >
            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm ring-1 ring-white/15">
              <div className="flex items-center justify-between text-emerald-200">
                <span className="text-xs font-medium uppercase tracking-wider">Agenda Kegiatan</span>
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {activities.filter((a) => a.status === 'terjadwal').length}
              </p>
              <p className="mt-1 text-xs text-emerald-100/80">Program kerja terjadwal</p>
            </div>

            {showPublicFinances && (
              <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm ring-1 ring-white/15">
                <div className="flex items-center justify-between text-emerald-200">
                  <span className="text-xs font-medium uppercase tracking-wider">Saldo Kas</span>
                  <Wallet className="h-4 w-4" />
                </div>
                <p className="mt-2 text-2xl font-bold">{formatRupiah(financeSummary.balance)}</p>
                <p className="mt-1 text-xs text-emerald-100/80">Transparansi publik real-time</p>
              </div>
            )}

            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm ring-1 ring-white/15">
              <div className="flex items-center justify-between text-emerald-200">
                <span className="text-xs font-medium uppercase tracking-wider">Berita & Info</span>
                <Newspaper className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold">{posts.length}</p>
              <p className="mt-1 text-xs text-emerald-100/80">Pengumuman & dokumentasi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Agenda & Kegiatan */}
      <section id="kegiatan" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Program Kerja
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Agenda & Kegiatan Terdekat
            </h2>
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Memuat agenda kegiatan...</p>
        ) : upcomingActivities.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Belum ada kegiatan yang dijadwalkan saat ini.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingActivities.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div>
                    {item.banner_url && (
                      <img
                        src={item.banner_url}
                        alt={item.title}
                        className="h-44 w-full object-cover"
                      />
                    )}
                    <div className="p-6 pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {ACTIVITY_CATEGORY_LABELS[item.category] ?? item.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.status === 'selesai'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          {ACTIVITY_STATUS_LABELS[item.status] ?? item.status}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="m-6 mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-emerald-600" />
                      <span>{formatDateTime(item.start_at)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      <span>{item.location}</span>
                    </div>
                  </div>
                </article>
            ))}
          </div>
        )}
      </section>

      {/* Transparansi Kas */}
      {showPublicFinances && (
      <section id="kas" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Akuntabilitas Publik
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Transparansi Kas Organisasi
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Rekap pemasukan, pengeluaran, dan saldo kas Karang Taruna Ardibangun yang dapat
              dipantau bersama oleh seluruh anggota dan warga.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-center justify-between text-emerald-800">
                <span className="text-xs font-semibold uppercase">Total Pemasukan</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-900">
                {formatRupiah(financeSummary.income)}
              </p>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
              <div className="flex items-center justify-between text-rose-800">
                <span className="text-xs font-semibold uppercase">Total Pengeluaran</span>
                <TrendingDown className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold text-rose-900">
                {formatRupiah(financeSummary.expense)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-xs font-semibold uppercase">Saldo Kas Tersedia</span>
                <Wallet className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">{formatRupiah(financeSummary.balance)}</p>
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Keterangan</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {finances.slice(0, 6).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDate(row.transaction_date)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{row.title}</p>
                        {row.description && (
                          <p className="text-xs text-slate-500">{row.description}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {FINANCE_CATEGORY_LABELS[row.category] ?? row.category}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                          row.type === 'pemasukan' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {row.type === 'pemasukan' ? '+' : '-'} {formatRupiah(row.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Berita & Pengumuman */}
      <section id="berita" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Informasi Terkini
          </span>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Berita & Pengumuman
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div>
                {post.cover_url && (
                  <img
                    src={post.cover_url}
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                )}
                <div className="p-6 pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                      {POST_CATEGORY_LABELS[post.category] ?? post.category}
                    </span>
                    <span className="text-slate-500">
                      {formatDate(post.published_at ?? post.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-slate-900">{post.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {post.excerpt || post.content.slice(0, 140)}
                  </p>
                </div>
              </div>
              <div className="p-6 pt-5">
                <button
                  type="button"
                  onClick={() => setSelectedPost(post)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Baca selengkapnya
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Kotak Aspirasi Warga */}
      <section id="aspirasi" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-5 lg:p-12">
          <div className="lg:col-span-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
              Kotak Aspirasi Warga
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Punya ide kegiatan kepemudaan, usulan perbaikan lingkungan, atau rencana kerja sama
              dengan Karang Taruna Ardibangun? Sampaikan langsung kepada pengurus kami.
            </p>
          </div>

          <form onSubmit={handleAspirationSubmit} className="space-y-4 lg:col-span-3">
            {aspirationDone && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {aspirationDone}
              </div>
            )}
            {aspirationError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {aspirationError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nama Pengirim
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Contoh: Budi (RT 02)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Kontak (WhatsApp / Email)
                </label>
                <input
                  type="text"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="Opsional"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Judul</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Topik aspirasi atau usulan"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AspirationCategory)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                >
                  {Object.entries(ASPIRATION_CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Pesan</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan saran, masukan, atau ide kegiatan Anda..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <button
              type="submit"
              disabled={aspirationSending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {aspirationSending ? 'Mengirim...' : 'Kirim Aspirasi'}
            </button>
          </form>
        </div>
      </section>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  {POST_CATEGORY_LABELS[selectedPost.category] ?? selectedPost.category}
                </span>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">{selectedPost.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Dipublikasikan {formatDate(selectedPost.published_at ?? selectedPost.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {selectedPost.cover_url && (
              <img
                src={selectedPost.cover_url}
                alt={selectedPost.title}
                className="mt-5 max-h-80 w-full rounded-xl object-cover ring-1 ring-slate-200"
              />
            )}
            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {selectedPost.content}
            </div>
          </div>
        </div>
      )}
      {/* Tombol mengambang & Popup Arisan Spinner (tampil saat ON, dibuka saat diklik) */}
      {showArisanSpinner && !arisanModalOpen && (
        <button
          type="button"
          onClick={() => setArisanModalOpen(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-3 text-sm font-bold text-slate-900 shadow-lg ring-1 ring-amber-500/40 transition hover:bg-amber-300"
        >
          <Dices className="h-4 w-4" />
          Spinner Arisan
        </button>
      )}
      {showArisanSpinner && (
        <ArisanSpinnerModal
          open={arisanModalOpen}
          onClose={() => setArisanModalOpen(false)}
        />
      )}
    </div>
  );
}
