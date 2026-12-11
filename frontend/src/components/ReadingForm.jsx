import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { getTodayDateString } from '../utils/date';
import { SLOTS } from '../utils/glucose';

export default function ReadingForm({
  initialReading = null,
  defaultDate = getTodayDateString(),
  defaultSlot = 'morning_fasting',
  serverError = '',
  isSubmitting = false,
  onSubmit,
  onCancel,
}) {
  const today = getTodayDateString();
  const isEditing = Boolean(initialReading);

  const [readingDate, setReadingDate] = useState(
    initialReading?.readingDate || defaultDate || today
  );
  const [slot, setSlot] = useState(
    initialReading?.slot || defaultSlot || 'morning_fasting'
  );
  const [value, setValue] = useState(
    initialReading?.value !== undefined ? String(initialReading.value) : ''
  );
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    const currentToday = getTodayDateString();

    if (!readingDate) {
      errors.readingDate = 'Please select a date.';
    } else if (readingDate > currentToday) {
      errors.readingDate = 'Date cannot be in the future.';
    }

    if (!slot) {
      errors.slot = 'Please select a time slot.';
    }

    const trimmed = value.trim();
    if (!trimmed) {
      errors.value = 'Please enter a glucose value.';
    } else if (!/^-?\d+$/.test(trimmed)) {
      errors.value = 'Value must be between 40 and 600 mg/dl.';
    } else {
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 40 || num > 600) {
        errors.value = 'Value must be between 40 and 600 mg/dl.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      readingDate,
      slot,
      value: Number(value.trim()),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div>
        <label htmlFor="readingDate" className="block text-sm font-medium text-slate-700 mb-1">
          Date
        </label>
        <input
          id="readingDate"
          name="readingDate"
          type="date"
          max={today}
          value={readingDate}
          onChange={(e) => {
            setReadingDate(e.target.value);
            if (fieldErrors.readingDate) {
              setFieldErrors((prev) => ({ ...prev, readingDate: '' }));
            }
          }}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
        />
        {fieldErrors.readingDate && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {fieldErrors.readingDate}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="slot" className="block text-sm font-medium text-slate-700 mb-1">
          Time slot
        </label>
        <select
          id="slot"
          name="slot"
          value={slot}
          onChange={(e) => {
            setSlot(e.target.value);
            if (fieldErrors.slot) {
              setFieldErrors((prev) => ({ ...prev, slot: '' }));
            }
          }}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
        >
          {SLOTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        {fieldErrors.slot && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {fieldErrors.slot}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="glucoseValue" className="block text-sm font-medium text-slate-700 mb-1">
          Glucose value (mg/dl)
        </label>
        <input
          id="glucoseValue"
          name="value"
          type="number"
          inputMode="numeric"
          step="1"
          placeholder="e.g., 115"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (fieldErrors.value) {
              setFieldErrors((prev) => ({ ...prev, value: '' }));
            }
          }}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
        />
        <p className="mt-1 text-xs text-slate-500">
          Enter a whole number between 40 and 600 mg/dl.
        </p>
        {fieldErrors.value && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {fieldErrors.value}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-xl bg-teal-600 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Update Reading'
              : 'Save Reading'}
        </button>
      </div>
    </form>
  );
}