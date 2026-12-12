import { ASPIRATION_CATEGORY_LABELS, ASPIRATION_STATUS_LABELS, formatDate } from '@/lib/format';
import { updateAspirationStatus } from '@/services/dataService';
import type { Aspiration, AspirationStatus } from '@/types/database';

interface Props {
  aspirations: Aspiration[];
  onRefresh: () => Promise<void>;
}

export function AspirationsTab({ aspirations, onRefresh }: Props) {
  async function handleStatusChange(item: Aspiration, status: AspirationStatus) {
    await updateAspirationStatus(item.id, status, item.admin_notes ?? undefined);
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      {aspirations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada aspirasi warga yang masuk.
        </div>
      ) : (
        aspirations.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-semibold text-sky-700">
                    {ASPIRATION_CATEGORY_LABELS[item.category] ?? item.category}
                  </span>
                  <span className="text-slate-500">{formatDate(item.created_at)}</span>
                </div>
                <h4 className="mt-2 text-base font-bold text-slate-900">{item.subject}</h4>
                <p className="text-xs text-slate-500">
                  Pengirim: {item.sender_name}{' '}
                  {item.sender_contact ? `(${item.sender_contact})` : ''}
                </p>
              </div>

              <select
                value={item.status}
                onChange={(e) =>
                  handleStatusChange(item, e.target.value as AspirationStatus)
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                {Object.entries(ASPIRATION_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
