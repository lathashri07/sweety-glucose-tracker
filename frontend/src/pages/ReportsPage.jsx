import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Calendar, ChevronLeft, ChevronRight, Clock, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { fetchReportsRequest } from '../api/reports.api';
import ReportSummaryCard from '../components/ReportSummaryCard';
import { formatDisplayDate, getTodayDateString, shiftDateString } from '../utils/date';
import { getGlucoseStatus } from '../utils/glucose';
import GlucoseChart from '../components/GlucoseChart';

export default function ReportsPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async (date) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchReportsRequest(date);
      setReportData(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load glucose reports.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedDate);
  }, [selectedDate, loadReports]);

  const isToday = selectedDate === today;
  const dailyReadings = reportData?.daily?.readings || [];

  return (
    <div className="space-y-6">
      {/* Header & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Glucose Reports</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Daily, month-to-date, and previous month summaries for{' '}
            <span className="font-medium text-slate-800">{formatDisplayDate(selectedDate)}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateString(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="relative">
            <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              aria-label="Select report date"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <button
            type="button"
            disabled={isToday}
            onClick={() => setSelectedDate(shiftDateString(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50 text-xs font-semibold text-teal-700 hover:bg-teal-100 cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 Report Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ReportSummaryCard
          title="Daily Report"
          subtitle="Selected date"
          report={reportData?.daily}
          loading={loading}
        />
        <ReportSummaryCard
          title="Month-to-Date"
          subtitle="1st of month to selected date"
          report={reportData?.monthToDate}
          loading={loading}
        />
        <ReportSummaryCard
          title="Monthly Report"
          subtitle="Whole previous month"
          report={reportData?.monthly}
          loading={loading}
        />
      </div>

      <GlucoseChart
        monthToDateRange={reportData?.monthToDate}
        monthlyRange={reportData?.monthly}
      />

      {/* Daily Readings Slot Breakdown */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Readings for {formatDisplayDate(selectedDate)}
            </h2>
            <p className="text-sm text-slate-500">
              Detailed breakdown by daily time slot.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Manage Readings</span>
          </Link>
        </div>

        {loading ? (
          <div className="pt-4 space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : dailyReadings.length === 0 ? (
          <div className="py-8 text-center">
            <Clock className="h-6 w-6 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              No readings recorded on {formatDisplayDate(selectedDate)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pick another date above or head to the Dashboard to log a reading.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 mt-2">
            {dailyReadings.map((reading) => {
              const status = getGlucoseStatus(reading.value);
              return (
                <li
                  key={reading.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                    <span className="text-sm font-medium text-slate-800">
                      {reading.slotLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.badgeClass}`}
                    >
                      {status.label}
                    </span>
                    <span className="text-sm font-bold text-slate-900 min-w-[72px] text-right">
                      {reading.value}{' '}
                      <span className="text-xs font-normal text-slate-500">mg/dl</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}