import { ChevronLeft, ChevronRight, Droplet, Pencil, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../utils/date';
import { getGlucoseStatus, SLOTS } from '../utils/glucose';

export default function ReadingsTable({
  readings,
  loading,
  slotFilter,
  onSlotFilterChange,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
}) {
  const page = pagination?.page || 1;
  const limit = pagination?.limit || 20;
  const total = pagination?.total || 0;
  const totalPages = pagination?.totalPages || 1;

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Reading History</h2>
          <p className="text-sm text-slate-500">
            All recorded blood glucose entries sorted by most recent date.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="slotFilter" className="text-xs font-medium text-slate-600">
            Filter by slot:
          </label>
          <select
            id="slotFilter"
            value={slotFilter}
            onChange={(e) => onSlotFilterChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-tulasi-500"
          >
            <option value="">All slots</option>
            {SLOTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-slate-50 animate-pulse" />
          ))}
        </div>
      ) : readings.length === 0 ? (
        <div className="p-10 text-center">
          <div className="mx-auto mb-3 h-11 w-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
            <Droplet className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">No readings found</h3>
          <p className="mt-1 text-sm text-slate-500">
            {slotFilter
              ? 'Try clearing the slot filter or add a new reading.'
              : 'Log your first blood glucose reading to start tracking.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Time Slot</th>
                  <th className="py-3 px-5">Glucose</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {readings.map((reading) => {
                  const status = getGlucoseStatus(reading.value);
                  return (
                    <tr key={reading.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                        {formatDisplayDate(reading.readingDate)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 whitespace-nowrap">
                        {reading.slotLabel}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                        {reading.value}{' '}
                        <span className="text-xs font-normal text-slate-500">mg/dl</span>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.badgeClass}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(reading)}
                            aria-label="Edit reading"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-tulasi-700 hover:bg-tulasi-50 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(reading)}
                            aria-label="Delete reading"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && (
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-slate-600">
                Showing <span className="font-semibold text-slate-800">{startItem}</span>–
                <span className="font-semibold text-slate-800">{endItem}</span> of{' '}
                <span className="font-semibold text-slate-800">{total}</span> readings
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => onPageChange(page - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>
                <span className="text-xs font-medium text-slate-600 px-1">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => onPageChange(page + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}