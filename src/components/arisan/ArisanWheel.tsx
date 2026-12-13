import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Lock, RotateCw, Sparkles } from 'lucide-react';
import type { ArisanParticipant } from '@/types/database';

const SLICE_COLORS = [
  '#059669', // emerald-600
  '#0284c7', // sky-600
  '#d97706', // amber-600
  '#e11d48', // rose-600
  '#7c3aed', // violet-600
  '#0d9488', // teal-600
  '#ea580c', // orange-600
  '#2563eb', // blue-600
];

interface Props {
  participants: ArisanParticipant[];
  canSpin: boolean;
  onConfirmWinner?: (winner: ArisanParticipant) => Promise<void>;
  confirming?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function ArisanWheel({
  participants,
  canSpin,
  onConfirmWinner,
  confirming = false,
}: Props) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<ArisanParticipant | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Reset selected winner if participant list changes after saving
  useEffect(() => {
    if (winner && !participants.some((p) => p.id === winner.id)) {
      setWinner(null);
    }
  }, [participants, winner]);

  const count = participants.length;
  const sliceAngle = useMemo(() => (count > 0 ? 360 / count : 360), [count]);

  function handleSpin() {
    if (!canSpin || spinning || count === 0) return;

    setWinner(null);
    setSpinning(true);

    const winnerIdx = Math.floor(Math.random() * count);
    const chosen = participants[winnerIdx];
    const centerAngle = winnerIdx * sliceAngle + sliceAngle / 2;
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.5;
    const desiredMod = (((360 - centerAngle + jitter) % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const nextRotation = rotation + 6 * 360 + delta;

    setRotation(nextRotation);

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(chosen);
    }, 4600);
  }

  async function handleSaveWinner() {
    if (!winner || !onConfirmWinner) return;
    await onConfirmWinner(winner);
    setWinner(null);
  }

  return (
    <div className="flex flex-col items-center">
      {/* Wheel Container */}
      <div className="relative flex items-center justify-center">
        {/* Top Pointer */}
        <div
          className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-md"
          aria-hidden="true"
        >
          <div className="h-0 w-0 border-x-[14px] border-t-[24px] border-x-transparent border-t-rose-600" />
        </div>

        <div className="relative h-72 w-72 rounded-full border-4 border-slate-800 bg-white shadow-xl sm:h-80 sm:w-80">
          {count === 0 ? (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-slate-100 p-6 text-center text-xs text-slate-500">
              <Sparkles className="mb-2 h-6 w-6 text-slate-400" />
              Semua peserta sudah menang atau belum ada peserta arisan aktif.
            </div>
          ) : (
            <svg
              viewBox="0 0 320 320"
              className="h-full w-full rounded-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning
                  ? 'transform 4.5s cubic-bezier(0.15, 0.85, 0.15, 1)'
                  : 'none',
              }}
            >
              {count === 1 ? (
                <g>
                  <circle cx="160" cy="160" r="158" fill={SLICE_COLORS[0]} />
                  <text
                    x="160"
                    y="95"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="14"
                    fontWeight="700"
                  >
                    {participants[0].full_name.slice(0, 18)}
                  </text>
                </g>
              ) : (
                participants.map((p, idx) => {
                  const startAngle = idx * sliceAngle;
                  const endAngle = startAngle + sliceAngle;
                  const midAngle = startAngle + sliceAngle / 2;
                  const color = SLICE_COLORS[idx % SLICE_COLORS.length];
                  const labelText =
                    p.full_name.length > 14 ? `${p.full_name.slice(0, 13)}…` : p.full_name;
                  const fontSize = count > 14 ? 9 : count > 8 ? 10.5 : 12;

                  return (
                    <g key={p.id}>
                      <path
                        d={describeSlice(160, 160, 158, startAngle, endAngle)}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x="160"
                        y="160"
                        fill="#ffffff"
                        fontSize={fontSize}
                        fontWeight="700"
                        textAnchor="end"
                        dominantBaseline="middle"
                        transform={`rotate(${midAngle - 90} 160 160) translate(142, 0)`}
                      >
                        {labelText}
                      </text>
                    </g>
                  );
                })
              )}
              <circle cx="160" cy="160" r="22" fill="#ffffff" stroke="#1e293b" strokeWidth="4" />
              <circle cx="160" cy="160" r="8" fill="#059669" />
            </svg>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 flex w-full max-w-sm flex-col items-center gap-3">
        {canSpin ? (
          <button
            type="button"
            disabled={spinning || count === 0}
            onClick={handleSpin}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
            {spinning ? 'Memutar Undian...' : 'Putar Spinner Arisan'}
          </button>
        ) : (
          <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-600">
            <Lock className="h-4 w-4 text-slate-500" />
            Hanya pengurus yang login yang dapat memutar spinner.
          </div>
        )}

        {winner && (
          <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center shadow-xs">
            <div className="mx-auto mb-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              <Award className="h-3.5 w-3.5" />
              Pemenang Terpilih
            </div>
            <p className="mt-1 text-lg font-extrabold text-emerald-950">{winner.full_name}</p>
            {winner.rt_rw && <p className="text-xs text-emerald-800">{winner.rt_rw}</p>}

            {canSpin && onConfirmWinner && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={confirming}
                  onClick={handleSaveWinner}
                  className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {confirming ? 'Menyimpan...' : 'Simpan Pemenang'}
                </button>
                <button
                  type="button"
                  disabled={confirming}
                  onClick={handleSpin}
                  className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Putar Ulang
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
