import { Mail, MapPin } from 'lucide-react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

export function Footer() {
  const { showPublicFinances } = useSiteSettings();

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <img
                src="/logo.jpg"
                alt="Logo Karang Taruna Ardibangun"
                className="h-10 w-10 rounded-full bg-white object-cover"
              />
              <span className="text-base font-bold">Karang Taruna Ardibangun</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Wadah pengembangan generasi muda Ardibangun yang berfokus pada aksi sosial,
              lingkungan, olahraga, kreativitas, dan pemberdayaan masyarakat.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navigasi Portal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="/#kegiatan" className="hover:text-emerald-400">
                  Agenda & Kegiatan
                </a>
              </li>
              {showPublicFinances && (
                <li>
                  <a href="/#kas" className="hover:text-emerald-400">
                    Transparansi Kas
                  </a>
                </li>
              )}
              <li>
                <a href="/#berita" className="hover:text-emerald-400">
                  Berita & Pengumuman
                </a>
              </li>
              <li>
                <a href="/#aspirasi" className="hover:text-emerald-400">
                  Kotak Aspirasi Warga
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Sekretariat
            </h3>
            <div className="mt-3 space-y-2.5 text-sm text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Balai Pemuda & RW Ardibangun, Indonesia</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>sekretariat@ardibangun.org</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Karang Taruna Ardibangun. Dibangun dengan React & Supabase.
        </div>
      </div>
    </footer>
  );
}
