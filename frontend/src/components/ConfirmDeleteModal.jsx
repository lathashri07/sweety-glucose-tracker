import { AlertTriangle } from 'lucide-react';
import { formatDisplayDate } from '../utils/date';

export default function ConfirmDeleteModal({
  reading,
  isDeleting,
  onConfirm,
  onCancel,
}) {
  if (!reading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-lg p-6">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="delete-modal-title" className="text-base font-bold text-slate-900">
              Delete this reading?
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Remove <strong>{reading.value} mg/dl</strong> ({reading.slotLabel}) on{' '}
              <strong>{formatDisplayDate(reading.readingDate)}</strong>? This cannot be
              undone.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}