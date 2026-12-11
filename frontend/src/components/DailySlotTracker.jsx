import { ChevronLeft, ChevronRight, Droplet } from 'lucide-react';
import { formatDisplayDate, getTodayDateString, shiftDateString } from '../utils/date';
import { getGlucoseStatus, SLOTS } from '../utils/glucose';

export default function DailySlotTracker({
  selectedDate,
  onDateChange,
  dayReadings,
  loading,
  onAddForSlot,
}) {
  const today = getTodayDateString();
  const isToday = selectedDate === today;

  const readingsBySlot = Object.fromEntries(
    dayReadings.map((reading) => [reading.slot, reading])
  );

  const loggedSlots = SLOTS.filter((slot) => Boolean(readingsBySlot[slot.key]));
  const loggedCount = loggedSlots.length;
  const remainingCount = SLOTS.length - loggedCount;

  const subtitleHint =
    loggedCount === 0
      ? 'Click "+ Add Reading" to log your first reading.'
      : remainingCount > 0
        ? `${loggedCount} of ${SLOTS.length} meal slots recorded.`
        : `All ${SLOTS.length} meal slots recorded.`;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Daily 4-Slot Log</h2>
            <span className="inline-flex items-center rounded-full bg-tulasi-50 px-2.5 py-0.5 text-xs font-semibold text-tulasi-700 border border-tulasi-200">
              {loggedCount} / 4 logged
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {formatDisplayDate(selectedDate)}
            {isToday ? ' (Today)' : ''} — {subtitleHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onDateChange(shiftDateString(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <input
            type="date"
            aria-label="Select date for daily log"
            max={today}
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onDateChange(e.target.value);
            }}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-tulasi-500"
          />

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
              className="px-3 py-1.5 rounded-xl border border-tulasi-200 bg-tulasi-50 text-xs font-semibold text-tulasi-700 hover:bg-tulasi-100 cursor-pointer"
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
      ) : loggedSlots.length === 0 ? (
        <div className="pt-5">
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-tulasi-50 border border-tulasi-200 text-tulasi-700 flex items-center justify-center">
              <Droplet className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              No readings logged for {formatDisplayDate(selectedDate)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click the{' '}
              <button
                type="button"
                onClick={() => onAddForSlot('morning_fasting')}
                className="font-semibold text-tulasi-700 hover:text-tulasi-800 hover:underline cursor-pointer"
              >
                + Add Reading
              </button>{' '}
              button to log a reading for any meal slot.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-5">
            {loggedSlots.map((slot) => {
              const reading = readingsBySlot[slot.key];
              const status = getGlucoseStatus(reading.value);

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

                  <div className="mt-4">
                    <span className="text-2xl font-bold text-slate-900">
                      {reading.value}
                    </span>
                    <span className="ml-1 text-xs font-medium text-slate-500">mg/dl</span>
                  </div>
                </div>
              );
            })}
          </div>

          {remainingCount > 0 && (
            <p className="mt-3.5 text-xs text-slate-500">
              {remainingCount} more meal {remainingCount === 1 ? 'slot' : 'slots'} available — click{' '}
              <button
                type="button"
                onClick={() => {
                  const nextOpen = SLOTS.find((s) => !readingsBySlot[s.key]);
                  onAddForSlot(nextOpen ? nextOpen.key : 'morning_fasting');
                }}
                className="font-semibold text-tulasi-700 hover:text-tulasi-800 hover:underline cursor-pointer"
              >
                + Add Reading
              </button>{' '}
              to log {remainingCount === 1 ? 'it' : 'another reading'}.
            </p>
          )}
        </>
      )}
    </section>
  );
}