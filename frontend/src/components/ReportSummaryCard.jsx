import { ArrowDown, ArrowUp, BarChart2, CalendarRange, Hash } from 'lucide-react';
import { formatDisplayDate } from '../utils/date';

export default function ReportSummaryCard({ title, subtitle, report, loading }) {
  const rangeText = report
    ? report.startDate === report.endDate
      ? formatDisplayDate(report.startDate)
      : `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}`
    : '';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap">
            <CalendarRange className="h-3.5 w-3.5 text-slate-500" />
            {loading ? '...' : rangeText}
          </span>
        </div>

        {loading ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : !report || report.count === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
            <BarChart2 className="h-6 w-6 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No readings yet</p>
            <p className="text-xs text-slate-500 mt-1">
              No glucose readings were logged during this period.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-tulasi-50/70 border border-tulasi-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-tulasi-700">
                Average
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {Number(report.average).toFixed(1)}{' '}
                <span className="text-xs font-normal text-slate-500">mg/dl</span>
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1">
                <Hash className="h-3 w-3" /> Readings
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">{report.count}</p>
            </div>

            <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 flex items-center gap-1">
                <ArrowUp className="h-3 w-3" /> Highest
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {report.highest}{' '}
                <span className="text-xs font-normal text-slate-500">mg/dl</span>
              </p>
            </div>

            <div className="rounded-xl bg-sky-50/60 border border-sky-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-700 flex items-center gap-1">
                <ArrowDown className="h-3 w-3" /> Lowest
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {report.lowest}{' '}
                <span className="text-xs font-normal text-slate-500">mg/dl</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}