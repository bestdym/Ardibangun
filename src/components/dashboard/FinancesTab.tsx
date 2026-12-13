import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, PlusCircle, Trash2 } from 'lucide-react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { FINANCE_CATEGORY_LABELS, formatDate, formatRupiah } from '@/lib/format';
import { createFinance, deleteFinance } from '@/services/dataService';
import type { Finance, FinanceCategory, FinanceType } from '@/types/database';

interface Props {
  finances: Finance[];
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function FinancesTab({ finances, isStaff, userId, onRefresh }: Props) {
  const { showPublicFinances, togglePublicFinances } = useSiteSettings();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<FinanceType>('pemasukan');
  const [category, setCategory] = useState<FinanceCategory>('iuran');
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [toggleNotice, setToggleNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleTogglePublic() {
    setToggling(true);
    setToggleNotice(null);
    const nextVal = !showPublicFinances;
    const res = await togglePublicFinances(nextVal);
    setToggling(false);
    if (res.warning) {
      setToggleNotice(res.warning);
    } else {
      setToggleNotice(
        nextVal
          ? 'Transparansi Kas sekarang DITAMPILKAN di halaman utama.'
          : 'Transparansi Kas sekarang DISEMBUNYIKAN dari halaman utama.',
      );
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Nominal harus lebih besar dari 0.');
      return;
    }

    setSaving(true);
    try {
      await createFinance({
        title,
        type,
        category,
        amount: Math.round(parsedAmount),
        transaction_date: transactionDate,
        description: description || null,
        receipt_url: null,
        recorded_by: userId,
      });
      setTitle('');
      setAmount('');
      setDescription('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mencatat transaksi kas.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Hapus catatan transaksi kas ini?')) return;
    await deleteFinance(id);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {isStaff && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              {showPublicFinances ? (
                <Eye className="h-5 w-5 text-emerald-600" />
              ) : (
                <EyeOff className="h-5 w-5 text-slate-400" />
              )}
              <h3 className="text-base font-bold text-slate-900">
                Visibilitas Transparansi Kas di Halaman Utama
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  showPublicFinances
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {showPublicFinances ? 'ON — Tampil' : 'OFF — Tidak Tampil'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Atur apakah ringkasan saldo & riwayat kas ditampilkan untuk pengunjung publik di
              halaman depan.
            </p>
            {toggleNotice && (
              <p className="mt-2 text-xs font-medium text-amber-700">{toggleNotice}</p>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={showPublicFinances}
            disabled={toggling}
            onClick={handleTogglePublic}
            className={`inline-flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
              showPublicFinances
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
            }`}
          >
            <span
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                showPublicFinances ? 'bg-emerald-400/50 justify-end' : 'bg-slate-400/60 justify-start'
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </span>
            {showPublicFinances ? 'Tampil (Klik untuk Sembunyikan)' : 'Tidak Tampil (Klik untuk Tampilkan)'}
          </button>
        </div>
      )}

      {isStaff && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <PlusCircle className="h-5 w-5 text-emerald-600" />
            Catat Transaksi Kas
          </h3>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul transaksi"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as FinanceType)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
            >
              <option value="pemasukan">Pemasukan (+)</option>
              <option value="pengeluaran">Pengeluaran (-)</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FinanceCategory)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
            >
              {Object.entries(FINANCE_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Nominal (Rp)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="date"
              required
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                {isStaff && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {finances.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {formatDate(row.transaction_date)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{row.title}</p>
                    {row.description && (
                      <p className="text-xs text-slate-500">{row.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {FINANCE_CATEGORY_LABELS[row.category] ?? row.category}
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                      row.type === 'pemasukan' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {row.type === 'pemasukan' ? '+' : '-'} {formatRupiah(row.amount)}
                  </td>
                  {isStaff && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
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
