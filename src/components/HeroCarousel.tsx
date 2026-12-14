import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';

export interface CarouselSlideItem {
  id: string;
  title: string | null;
  image_url: string;
}

interface Props {
  slides: CarouselSlideItem[];
  intervalMs?: number;
}

export function HeroCarousel({ slides, intervalMs = 3000 }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, intervalMs, paused]);

  if (count === 0) {
    return (
      <div className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-3xl bg-white/10 p-6 text-center backdrop-blur-sm ring-1 ring-white/20">
        <img
          src="/logo.jpg"
          alt="Logo Karang Taruna Ardibangun"
          className="h-20 w-20 rounded-full bg-white object-cover shadow-md ring-2 ring-white/40"
        />
        <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-white">
          <Images className="h-4 w-4 text-emerald-200" />
          Galeri Dokumentasi Kegiatan
        </p>
        <p className="mt-1 max-w-xs text-xs text-emerald-100/80">
          Foto kegiatan yang diatur admin melalui Dashboard → Galeri Hero akan tampil bergantian
          di sini.
        </p>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-emerald-950/50 shadow-2xl ring-1 ring-white/20"
    >
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image_url}
              alt={slide.title || 'Dokumentasi kegiatan Karang Taruna Ardibangun'}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
            {slide.title && (
              <div className="absolute right-0 bottom-8 left-0 px-5 sm:bottom-9">
                <p className="line-clamp-2 text-sm font-semibold text-white drop-shadow-sm sm:text-base">
                  {slide.title}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
            aria-label="Foto sebelumnya"
            className="absolute top-1/2 left-3 z-20 -translate-y-1/2 rounded-full bg-slate-900/50 p-1.5 text-white opacity-0 backdrop-blur-xs transition hover:bg-slate-900/80 group-hover:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
            aria-label="Foto berikutnya"
            className="absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-full bg-slate-900/50 p-1.5 text-white opacity-0 backdrop-blur-xs transition hover:bg-slate-900/80 group-hover:opacity-100"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute right-0 bottom-3 left-0 z-20 flex items-center justify-center gap-1.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Pilih slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
