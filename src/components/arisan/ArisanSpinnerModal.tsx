import { useEffect, useState } from 'react';
import { Sparkles, Trophy, Users, X } from 'lucide-react';
import { ArisanWheel } from '@/components/arisan/ArisanWheel';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate, formatRupiah } from '@/lib/format';
import {
  fetchArisanDraws,
  fetchArisanParticipants,
  recordArisanWinner,
} from '@/services/dataService';
import type { ArisanDraw, ArisanParticipant } from '@/types/database';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ArisanSpinnerModal({ open, onClose }: Props) {
  const { user, isStaff } = useAuth();
  const [participants, setParticipants] = useState<ArisanParticipant[]>([]);
  const [draws, setDraws] = useState<ArisanDraw[]>([]);
  const [loading, setLoading] = useState(true);
  const [roundLabel, setRoundLabel] = useState(
    `Putaran ${new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())}`,
  );
  const [amount, setAmount] = useState('0');
  const [confirming, setConfirming] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function loadArisan() {
    try {
      const [pData, dData] = await Promise.all([
        fetchArisanParticipants(),
        fetchArisanDraws(),
      ]);
      setParticipants(pData);
      setDraws(dData);
    } catch {
      // ignore if tables not created yet
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    loadArisan();
  }, [open]);

  if (!open) return null;

  const eligible = participants.filter((p) => p.is_active && !p.has_won);

  async function handleConfirmWinner(winner: ArisanParticipant) {
    setConfirming(true);
    setStatusMsg(null);
    try {
      await recordArisanWinner({
        participant: winner,
        roundLabel: roundLabel.trim() || 'Putaran Arisan',
        amount: Number(amount) || 0,
        drawnBy: user?.id ?? '',
      });
      setStatusMsg(`Selamat! ${winner.full_name} tercatat sebagai pemenang ${roundLabel}.`);
      await loadArisan();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan pemenang.');
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Undian Spinner Arisan Ardibangun
              </h2>
              <p className="text-xs text-slate-500">
                Peserta belum dapat: <strong>{eligible.length}</strong> dari{' '}
                <strong>{participants.filter((p) => p.is_active).length}</strong> peserta aktif
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Tutup popup arisan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid gap-8 p-6 lg:grid-cols-5">
          <div className="flex flex-col items-center justify-center lg:col-span-3">
            {loading ? (
              <p className="py-12 text-sm text-slate-500">Memuat data undian arisan...</p>
            ) : (
              <ArisanWheel
                participants={eligible}
                canSpin={isStaff}
                onConfirmWinner={isStaff ? handleConfirmWinner : undefined}
                confirming={confirming}
              />
            )}
            {statusMsg && (
              <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                {statusMsg}
              </p>
            )}
          </div>

          {/* Info & Pengaturan Putaran */}
          <div className="space-y-5 lg:col-span-2">
            {isStaff && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Pengaturan Putaran Ini
                </h3>
                <div className="mt-3 space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Label Putaran / Bulan
                    </label>
                    <input
                      type="text"
                      value={roundLabel}
                      onChange={(e) => setRoundLabel(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Nominal Arisan (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Users className="h-4 w-4 text-emerald-600" />
                Kandidat Putaran Ini ({eligible.length})
              </h3>
              <div className="mt-2.5 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                {eligible.length === 0 ? (
                  <span className="text-xs text-slate-400">Tidak ada kandidat tersisa.</span>
                ) : (
                  eligible.map((p) => (
                    <span
                      key={p.id}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {p.full_name}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Trophy className="h-4 w-4 text-amber-500" />
                Riwayat Pemenang Terbaru
              </h3>
              <div className="mt-2.5 space-y-2">
                {draws.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada riwayat undian.</p>
                ) : (
                  draws.slice(0, 5).map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{d.winner_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {d.round_label} • {formatDate(d.draw_date)}
                        </p>
                      </div>
                      {d.amount > 0 && (
                        <span className="font-semibold text-emerald-700">
                          {formatRupiah(d.amount)}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
