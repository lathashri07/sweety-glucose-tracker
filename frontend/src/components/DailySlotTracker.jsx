import { Calendar, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatDisplayDate, getTodayDateString, shiftDateString } from '../utils/date';
import { getGlucoseStatus, SLOTS } from '../utils/glucose';

export default function DailySlotTracker({
  selectedDate,
  onDateChange,
  dayReadings,
  loading,
  onAddForSlot,
  onEdit,
  onDelete,
}) {
  const today = getTodayDateString();
  const isToday = selectedDate === today;

  const readingsBySlot = Object.fromEntries(
    dayReadings.map((reading) => [reading.slot, reading])
  );

  const loggedCount = dayReadings.length;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Daily 4-Slot Log</h2>
            <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 border border-teal-200">
              {loggedCount} / 4 logged
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {formatDisplayDate(selectedDate)}
            {isToday ? ' (Today)' : ''} — Click any open slot to log a reading.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDateChange(shiftDateString(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="relative">
            <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              aria-label="Select date for daily log"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onDateChange(e.target.value);
              }}
              className="rounded-xl border border-slate-200 pl-9 pr-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <button
            type="button"
            disabled={isToday}
            onClick={() => onDateChange(shiftDateString(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {!isToday && (
            <button
              type="button"
              onClick={() => onDateChange(today)}
              className="px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50 text-xs font-semibold text-teal-700 hover:bg-teal-100 cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-5">
          {SLOTS.map((slot) => (
            <div
              key={slot.key}
              className="h-32 rounded-xl border border-slate-100 bg-slate-50 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-5">
          {SLOTS.map((slot) => {
            const reading = readingsBySlot[slot.key];
            const status = reading ? getGlucoseStatus(reading.value) : null;

            if (reading) {
              return (
                <div
                  key={slot.key}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{slot.label}</p>
                      <p className="text-[11px] text-slate-400">{slot.hint}</p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <span className="text-2xl font-bold text-slate-900">
                        {reading.value}
                      </span>
                      <span className="ml-1 text-xs font-medium text-slate-500">mg/dl</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(reading)}
                        aria-label={`Edit ${slot.label} reading`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50 cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(reading)}
                        aria-label={`Delete ${slot.label} reading`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => onAddForSlot(slot.key)}
                className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-left hover:border-teal-500 hover:bg-teal-50/30 transition-colors flex flex-col justify-between min-h-[128px] cursor-pointer group"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-700">{slot.label}</p>
                  <p className="text-[11px] text-slate-400">{slot.hint}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 group-hover:text-teal-800">
                  <Plus className="h-4 w-4" />
                  <span>Log reading</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}