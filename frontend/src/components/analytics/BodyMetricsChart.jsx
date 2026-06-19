import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import PropTypes from 'prop-types';
import EmptyState from '../ui/EmptyState';

const METRIC_TABS = [
  { key: 'weight', label: 'Weight', unit: 'kg' },
  { key: 'bodyFatPercent', label: 'Body Fat', unit: '%' },
  { key: 'measurements.chest', label: 'Chest', unit: 'cm' },
  { key: 'measurements.waist', label: 'Waist', unit: 'cm' },
  { key: 'measurements.hips', label: 'Hips', unit: 'cm' },
  { key: 'measurements.arms', label: 'Arms', unit: 'cm' },
];

function getFieldValue(entry, fieldPath) {
  return fieldPath.split('.').reduce((value, key) => (value == null ? null : value[key]), entry);
}

function formatDateLabel(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 shadow-lg">
      <p className="text-xs text-[var(--color-text-muted)]">{formatDateLabel(label)}</p>
      <p className="text-sm font-semibold text-[var(--color-text)]">
        {payload[0].value}
        {unit}
      </p>
    </div>
  );
}

function BodyMetricsChart({ entries, isLoading }) {
  const [activeMetric, setActiveMetric] = useState(METRIC_TABS[0]);

  const chartData = useMemo(() => {
    return [...entries]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((entry) => ({
        date: entry.date,
        value: getFieldValue(entry, activeMetric.key),
      }))
      .filter((point) => point.value !== null && point.value !== undefined);
  }, [entries, activeMetric]);

  const hasData = chartData.length > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
          Body Metrics
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {METRIC_TABS.map((tab) => {
            const isActive = tab.key === activeMetric.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveMetric(tab)}
                className={[
                  'rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-card-hover)] hover:text-[var(--color-text)]',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && (
        <div className="skeleton h-64 w-full" />
      )}

      {!isLoading && !hasData && (
        <EmptyState
          title="No data yet"
          message={`Log a ${activeMetric.label.toLowerCase()} entry to see your trend here.`}
        />
      )}

      {!isLoading && hasData && (
        <motion.div
          key={activeMetric.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="h-64 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatDateLabel}
                stroke="var(--color-text-muted)"
                tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
              />
              <YAxis
                stroke="var(--color-text-muted)"
                tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip content={<CustomTooltip unit={activeMetric.unit} />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--color-primary)"
                strokeWidth={2.5}
                dot={{ r: 3, fill: 'var(--color-primary)', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--color-primary-hover)', strokeWidth: 0 }}
                isAnimationActive
                animationDuration={400}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}

BodyMetricsChart.propTypes = {
  entries: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      weight: PropTypes.number,
      bodyFatPercent: PropTypes.number,
      measurements: PropTypes.object,
    })
  ).isRequired,
  isLoading: PropTypes.bool,
};

BodyMetricsChart.defaultProps = {
  isLoading: false,
};

export default BodyMetricsChart;