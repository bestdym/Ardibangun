export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const INTERNAL_AUTH_DOMAIN = 'ardibangun.org';

export function normalizeUsernameToEmail(input: string): string {
  const cleaned = input.trim().toLowerCase().replace(/\s+/g, '');
  if (!cleaned) return '';
  return cleaned.includes('@') ? cleaned : `${cleaned}@${INTERNAL_AUTH_DOMAIN}`;
}

export function formatUsername(email: string | null | undefined): string {
  if (!email) return '-';
  const suffix = `@${INTERNAL_AUTH_DOMAIN}`;
  return email.toLowerCase().endsWith(suffix) ? email.slice(0, -suffix.length) : email;
}

export const ACTIVITY_CATEGORY_LABELS: Record<string, string> = {
  sosial: 'Sosial',
  olahraga: 'Olahraga',
  kreatif: 'Ekonomi Kreatif',
  keagamaan: 'Keagamaan',
  lingkungan: 'Lingkungan',
  rapat: 'Rapat Pengurus',
};

export const ACTIVITY_STATUS_LABELS: Record<string, string> = {
  terjadwal: 'Terjadwal',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export const FINANCE_CATEGORY_LABELS: Record<string, string> = {
  iuran: 'Iuran Anggota',
  donasi: 'Donasi Warga',
  event: 'Kegiatan / Event',
  operasional: 'Operasional',
  perlengkapan: 'Perlengkapan',
  lainnya: 'Lainnya',
};

export const POST_CATEGORY_LABELS: Record<string, string> = {
  pengumuman: 'Pengumuman',
  berita: 'Berita',
  artikel: 'Artikel',
  dokumentasi: 'Dokumentasi',
};

export const ASPIRATION_CATEGORY_LABELS: Record<string, string> = {
  saran: 'Saran Umum',
  kegiatan: 'Usulan Kegiatan',
  lingkungan: 'Lingkungan',
  kerjasama: 'Kerjasama',
  lainnya: 'Lainnya',
};

export const ASPIRATION_STATUS_LABELS: Record<string, string> = {
  baru: 'Baru',
  diproses: 'Diproses',
  selesai: 'Selesai',
};
