import { useState, type FormEvent } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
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
  const [title, setTitle] = useState('');
  const [type, setType] = useState<FinanceType>('pemasukan');
  const [category, setCategory] = useState<FinanceCategory>('iuran');
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
