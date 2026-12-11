import { X } from 'lucide-react';
import ReadingForm from './ReadingForm';

export default function ReadingFormModal({
  isOpen,
  initialReading,
  defaultDate,
  defaultSlot,
  serverError,
  isSubmitting,
  onSubmit,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 id="reading-modal-title" className="text-lg font-bold text-slate-900">
            {initialReading ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ReadingForm
          key={`${initialReading?.id || 'new'}-${defaultDate}-${defaultSlot}`}
          initialReading={initialReading}
          defaultDate={defaultDate}
          defaultSlot={defaultSlot}
          serverError={serverError}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}