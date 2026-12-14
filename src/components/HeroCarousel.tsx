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

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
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
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-3xl bg-white/10 p-6 text-center backdrop-blur-sm ring-1 ring-white/20">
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
          Foto kegiatan yang diatur admin melalui Dashboard → Galeri Hero akan tampil bertumpuk &
          bergantian di sini.
        </p>
      </div>
    );
  }

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="flex w-full flex-col items-center select-none"
    >
      {/* Stacked Fan Card Deck */}
      <div className="relative flex h-64 w-full max-w-md items-center justify-center sm:h-72 lg:h-80">
        {slides.map((slide, idx) => {
          const offset = getCircularOffset(idx, safeIndex, count);
          const isCenter = offset === 0;
          const isRight = offset === 1 || (count === 2 && offset === -1);
          const isLeft = count >= 3 && offset === -1;

          let cardTransform = 'translate3d(0, 12%, 0) scale(0.76) rotate(0deg)';
          let cardClasses = 'z-10 opacity-0 pointer-events-none';

          if (isCenter) {
            cardTransform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
            cardClasses = 'z-30 opacity-100 shadow-2xl';
          } else if (isRight) {
            cardTransform = 'translate3d(34%, 6%, 0) scale(0.84) rotate(10deg)';
            cardClasses = 'z-20 opacity-95 shadow-xl cursor-pointer hover:brightness-105';
          } else if (isLeft) {
            cardTransform = 'translate3d(-34%, 6%, 0) scale(0.84) rotate(-10deg)';
            cardClasses = 'z-20 opacity-95 shadow-xl cursor-pointer hover:brightness-105';
          }

          return (
            <div
              key={slide.id}
              onClick={() => {
                if (isRight) goNext();
                if (isLeft) goPrev();
              }}
              style={{
                transform: cardTransform,
                transition:
                  'transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
              }}
              className={`absolute h-56 w-52 overflow-hidden rounded-3xl bg-slate-900 ring-[3px] ring-white sm:h-64 sm:w-60 lg:h-72 lg:w-64 ${cardClasses}`}
            >
              <img
                src={slide.image_url}
                alt={slide.title || 'Dokumentasi kegiatan Karang Taruna Ardibangun'}
                className="h-full w-full object-cover"
              />
              {!isCenter && <div className="absolute inset-0 bg-slate-950/20" />}
              {isCenter && slide.title && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent px-4 pt-8 pb-3">
                  <p className="line-clamp-2 text-xs font-semibold text-white drop-shadow-xs sm:text-sm">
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
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-0 z-40 -translate-y-1/2 rounded-full bg-slate-950/55 p-2 text-white backdrop-blur-xs transition hover:bg-slate-950/80 sm:left-1"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-0 z-40 -translate-y-1/2 rounded-full bg-slate-950/55 p-2 text-white backdrop-blur-xs transition hover:bg-slate-950/80 sm:right-1"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Dots Indicator */}
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Pilih slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === safeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
