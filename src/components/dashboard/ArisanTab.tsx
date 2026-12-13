import { useState, type FormEvent } from 'react';
import {
  Dices,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ArisanWheel } from '@/components/arisan/ArisanWheel';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { formatDate, formatRupiah } from '@/lib/format';
import {
  createArisanParticipant,
  deleteArisanDraw,
  deleteArisanParticipant,
  importMembersToArisan,
  recordArisanWinner,
  resetArisanRound,
  updateArisanParticipant,
} from '@/services/dataService';
import type { ArisanDraw, ArisanParticipant, Member } from '@/types/database';

interface Props {
  participants: ArisanParticipant[];
  draws: ArisanDraw[];
  members: Member[];
  arisanError: string | null;
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function ArisanTab({
  participants,
  draws,
  members,
  arisanError,
  isStaff,
  userId,
  onRefresh,
}: Props) {
  const { showArisanSpinner, toggleArisanSpinner } = useSiteSettings();
  const [toggling, setToggling] = useState(false);
  const [toggleNotice, setToggleNotice] = useState<string | null>(null);

  // Draw config
  const [roundLabel, setRoundLabel] = useState(
    `Putaran ${new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())}`,
  );
  const [amount, setAmount] = useState('0');
  const [confirmingWinner, setConfirmingWinner] = useState(false);
  const [drawMessage, setDrawMessage] = useState<string | null>(null);

  // Add/Edit participant form
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rtRw, setRtRw] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [savingParticipant, setSavingParticipant] = useState(false);
  const [importing, setImporting] = useState(false);
  const [participantMsg, setParticipantMsg] = useState<string | null>(null);

  const eligible = participants.filter((p) => p.is_active && !p.has_won);

  async function handleToggleSpinner() {
    setToggling(true);
    setToggleNotice(null);
    const nextVal = !showArisanSpinner;
    const res = await toggleArisanSpinner(nextVal);
    setToggling(false);
    if (res.warning) {
      setToggleNotice(res.warning);
    } else {
      setToggleNotice(
        nextVal
          ? 'Popup Spinner Arisan sekarang AKTIF (ON) dan tampil di halaman utama.'
          : 'Popup Spinner Arisan sekarang NONAKTIF (OFF) di halaman utama.',
      );
    }
  }

  async function handleConfirmWinner(winner: ArisanParticipant) {
    setConfirmingWinner(true);
    setDrawMessage(null);
    try {
      await recordArisanWinner({
        participant: winner,
        roundLabel: roundLabel.trim() || 'Putaran Arisan',
        amount: Number(amount) || 0,
        drawnBy: userId,
      });
      setDrawMessage(`Pemenang "${winner.full_name}" berhasil disimpan ke riwayat arisan.`);
      await onRefresh();
    } catch (err) {
      setDrawMessage(err instanceof Error ? err.message : 'Gagal menyimpan pemenang arisan.');
    } finally {
      setConfirmingWinner(false);
    }
  }

  function openAddForm() {
    setEditingId(null);
    setFullName('');
    setPhone('');
    setRtRw('');
    setIsActive(true);
    setParticipantMsg(null);
    setFormOpen(true);
  }

  function openEditForm(p: ArisanParticipant) {
    setEditingId(p.id);
    setFullName(p.full_name);
    setPhone(p.phone ?? '');
    setRtRw(p.rt_rw ?? '');
    setIsActive(p.is_active);
    setParticipantMsg(null);
    setFormOpen(true);
  }

  async function handleSaveParticipant(e: FormEvent) {
    e.preventDefault();
    setSavingParticipant(true);
    setParticipantMsg(null);
    try {
      if (editingId) {
        await updateArisanParticipant(editingId, {
          full_name: fullName,
          phone: phone || null,
          rt_rw: rtRw || null,
          is_active: isActive,
        });
      } else {
        await createArisanParticipant({
          full_name: fullName,
          phone: phone || null,
          rt_rw: rtRw || null,
          has_won: false,
          won_round: null,
          won_at: null,
          is_active: isActive,
          created_by: userId || null,
        });
      }
      setFormOpen(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setParticipantMsg(err instanceof Error ? err.message : 'Gagal menyimpan peserta arisan.');
    } finally {
      setSavingParticipant(false);
    }
  }

  async function handleImportMembers() {
    setImporting(true);
    setParticipantMsg(null);
    try {
      const addedCount = await importMembersToArisan(members, participants, userId);
      setParticipantMsg(
        addedCount > 0
          ? `Berhasil mengimpor ${addedCount} anggota aktif ke daftar peserta arisan.`
          : 'Semua anggota aktif sudah ada di daftar arisan (atau data anggota masih kosong).',
      );
      await onRefresh();
    } catch (err) {
      setParticipantMsg(err instanceof Error ? err.message : 'Gagal mengimpor data anggota.');
    } finally {
      setImporting(false);
    }
  }

  async function handleDeleteParticipant(p: ArisanParticipant) {
    if (!window.confirm(`Hapus "${p.full_name}" dari peserta arisan?`)) return;
    await deleteArisanParticipant(p.id);
    await onRefresh();
  }

  async function handleResetRound() {
    if (
      !window.confirm(
        'Reset putaran arisan? Semua peserta akan dikembalikan ke status "Belum Dapat" untuk memulai periode baru.',
      )
    ) {
      return;
    }
    await resetArisanRound();
    await onRefresh();
  }

  async function handleDeleteDraw(d: ArisanDraw) {
    if (!window.confirm(`Hapus riwayat pemenang "${d.winner_name}"?`)) return;
    await deleteArisanDraw(d.id);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {arisanError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          Tabel arisan belum tersedia di Supabase ({arisanError}). Jalankan SQL pembuatan tabel{' '}
          <code>arisan_participants</code> dan <code>arisan_draws</code> di Supabase SQL Editor.
        </div>
      )}

      {/* ON / OFF Switch untuk Popup Spinner di Halaman Utama */}
      {isStaff && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {showArisanSpinner ? (
                <Eye className="h-5 w-5 text-emerald-600" />
              ) : (
                <EyeOff className="h-5 w-5 text-slate-400" />
              )}
              <h3 className="text-base font-bold text-slate-900">
                Popup Spinner Arisan di Halaman Utama
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  showArisanSpinner
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {showArisanSpinner ? 'ON — Tampil' : 'OFF — Tidak Tampil'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Saat ON, tombol Spinner Arisan tampil di halaman utama agar bisa dibuka oleh
              pengunjung & pengurus. Hanya pengurus yang login yang bisa memutar spinner.
            </p>
            {toggleNotice && (
              <p className="mt-2 text-xs font-medium text-amber-700">{toggleNotice}</p>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={showArisanSpinner}
            disabled={toggling}
            onClick={handleToggleSpinner}
            className={`inline-flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
              showArisanSpinner
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
            }`}
          >
            <span
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                showArisanSpinner
                  ? 'justify-end bg-emerald-400/50'
                  : 'justify-start bg-slate-400/60'
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </span>
            {showArisanSpinner ? 'Tampil (Klik untuk OFF)' : 'Tidak Tampil (Klik untuk ON)'}
          </button>
        </div>
      )}

      {/* Area Undian Spinner Pengurus */}
      <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-5">
        <div className="flex flex-col items-center justify-center lg:col-span-3">
          <h3 className="mb-4 flex items-center gap-2 self-start text-base font-bold text-slate-900">
            <Dices className="h-5 w-5 text-emerald-600" />
            Spinner Undian Arisan ({eligible.length} Kandidat Tersisa)
          </h3>

          <ArisanWheel
            participants={eligible}
            canSpin={isStaff}
            onConfirmWinner={isStaff ? handleConfirmWinner : undefined}
            confirming={confirmingWinner}
          />

          {drawMessage && (
            <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              {drawMessage}
            </p>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Pengaturan Kocokan
            </h4>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Label Putaran / Bulan
                </label>
                <input
                  type="text"
                  value={roundLabel}
                  onChange={(e) => setRoundLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Nominal Arisan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Trophy className="h-4 w-4 text-amber-500" />
              Riwayat Pemenang ({draws.length})
            </h4>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {draws.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada pemenang arisan tercatat.</p>
              ) : (
                draws.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{d.winner_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {d.round_label} • {formatDate(d.draw_date)}
                        {d.amount > 0 ? ` • ${formatRupiah(d.amount)}` : ''}
                      </p>
                    </div>
                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => handleDeleteDraw(d)}
                        className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                        title="Hapus riwayat"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Peserta Arisan */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-5 w-5 text-emerald-600" />
              Peserta Arisan ({participants.length})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Peserta berstatus &ldquo;Belum Dapat&rdquo; otomatis masuk ke roda spinner.
            </p>
          </div>

          {isStaff && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={importing}
                onClick={handleImportMembers}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
                {importing ? 'Mengimpor...' : 'Impor dari Anggota'}
              </button>
              <button
                type="button"
                onClick={handleResetRound}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Putaran
              </button>
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Peserta
              </button>
            </div>
          )}
        </div>

        {participantMsg && (
          <div className="border-b border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs text-emerald-800">
            {participantMsg}
          </div>
        )}

        {isStaff && formOpen && (
          <form
            onSubmit={handleSaveParticipant}
            className="border-b border-slate-200 bg-slate-50/80 p-5"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {editingId ? 'Edit Peserta Arisan' : 'Tambah Peserta Arisan'}
              </h4>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama Peserta *"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={rtRw}
                onChange={(e) => setRtRw(e.target.value)}
                placeholder="RT / RW"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="No. WhatsApp"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                Peserta Aktif
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingParticipant}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingParticipant ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Status Undian</th>
                {isStaff && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {participants.length === 0 ? (
                <tr>
                  <td
                    colSpan={isStaff ? 4 : 3}
                    className="px-4 py-8 text-center text-xs text-slate-500"
                  >
                    Belum ada peserta arisan. Klik <strong>Tambah Peserta</strong> atau{' '}
                    <strong>Impor dari Anggota</strong>.
                  </td>
                </tr>
              ) : (
                participants.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{p.full_name}</p>
                      <p className="text-xs text-slate-500">{p.phone || '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.rt_rw || '-'}</td>
                    <td className="px-4 py-3">
                      {!p.is_active ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          Non-Aktif
                        </span>
                      ) : p.has_won ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Sudah Dapat {p.won_round ? `(${p.won_round})` : ''}
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Belum Dapat
                        </span>
                      )}
                    </td>
                    {isStaff && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteParticipant(p)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
