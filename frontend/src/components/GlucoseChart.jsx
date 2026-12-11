import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchReadingsRequest } from '../api/readings.api';
import { formatDisplayDate } from '../utils/date';

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatShortAxisDate(dateStr) {
  const [, month, day] = dateStr.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-md text-xs">
      <p className="font-semibold text-slate-900">{formatDisplayDate(point.readingDate)}</p>
      <p className="text-slate-500 mt-0.5">{point.slotLabel}</p>
      <p className="mt-1 text-sm font-bold text-tulasi-700">{point.value} mg/dl</p>
    </div>
  );
}

export default function GlucoseChart({ monthToDateRange, monthlyRange }) {
  const [mode, setMode] = useState('monthToDate'); // 'monthToDate' | 'monthly'
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  const activeRange = mode === 'monthToDate' ? monthToDateRange : monthlyRange;
  const startDate = activeRange?.startDate;
  const endDate = activeRange?.endDate;

  useEffect(() => {
    let active = true;

    async function loadChartSeries() {
      if (!startDate || !endDate) {
        setSeries([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetchReadingsRequest({
          startDate,
          endDate,
          limit: 200,
        });
        if (!active) return;

        // API returns DESC order; reverse to plot left-to-right chronologically
        const chronological = [...(res.data || [])].reverse().map((r) => ({
          ...r,
          axisLabel: formatShortAxisDate(r.readingDate),
        }));
        setSeries(chronological);
      } catch {
        if (active) setSeries([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadChartSeries();
    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Monthly Glucose Trend</h2>
          <p className="text-sm text-slate-500">
            {startDate && endDate
              ? `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`
              : 'Select a date to view trend'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setMode('monthToDate')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'monthToDate'
                ? 'bg-white text-tulasi-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Month-to-Date
          </button>
          <button
            type="button"
            onClick={() => setMode('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'monthly'
                ? 'bg-white text-tulasi-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Previous Month
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 h-[300px] rounded-xl bg-slate-50 animate-pulse" />
      ) : series.length === 0 ? (
        <div className="py-12 text-center">
          <TrendingUp className="h-6 w-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No readings to chart</p>
          <p className="text-xs text-slate-500 mt-1">
            No readings exist in this date range yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={series} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="axisLabel"
                tick={{ fontSize: 12, fill: '#64748b' }}
                minTickGap={24}
              />
              <YAxis
                domain={[40, 'auto']}
                tick={{ fontSize: 12, fill: '#64748b' }}
                unit=" "
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={70}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                label={{ value: '70', position: 'insideBottomLeft', fill: '#d97706', fontSize: 11 }}
              />
              <ReferenceLine
                y={140}
                stroke="#28b808"
                strokeDasharray="4 4"
                label={{ value: '140', position: 'insideTopLeft', fill: '#166e03', fontSize: 11 }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#1b8504"
                strokeWidth={2.75}
                dot={{ r: 3.5, fill: '#28b808', stroke: '#166e03', strokeWidth: 1 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}