import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import PropTypes from 'prop-types';
import EmptyState from '../ui/EmptyState';

function formatDateLabel(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 shadow-lg">
      <p className="text-xs text-[var(--color-text-muted)]">{formatDateLabel(label)}</p>
      <p className="text-sm font-semibold text-[var(--color-text)]">{payload[0].value} kg</p>
    </div>
  );
}

function WeightChart({ entries, targetWeight, isLoading }) {
  const chartData = useMemo(
    () =>
      [...entries]
        .filter((entry) => typeof entry.weight === 'number')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map((entry) => ({ date: entry.date, value: entry.weight })),
    [entries]
  );

  const latestWeight = chartData.length > 0 ? chartData[chartData.length - 1].value : null;
  const firstWeight = chartData.length > 0 ? chartData[0].value : null;

  const totalChange = useMemo(() => {
    if (latestWeight === null || firstWeight === null) return null;
    return Math.round((latestWeight - firstWeight) * 10) / 10;
  }, [latestWeight, firstWeight]);

  const hasData = chartData.length > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">Weight</h3>
          {latestWeight !== null && (
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[var(--color-text)]">{latestWeight}</span>
              <span className="text-sm text-[var(--color-text-secondary)]">kg</span>
              {totalChange !== null && totalChange !== 0 && (
                <span
                  className={
                    totalChange < 0
                      ? 'text-sm font-medium text-[var(--color-success)]'
                      : 'text-sm font-medium text-[var(--color-text-secondary)]'
                  }
                >
                  {totalChange > 0 ? '+' : ''}
                  {totalChange} kg
                </span>
              )}
            </div>
          )}
        </div>

        {targetWeight && (
          <div className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5">
            <span className="h-1.5 w-3 rounded-full bg-[var(--color-primary-hover)] opacity-70" />
            <span className="text-xs text-[var(--color-text-secondary)]">
              Target {targetWeight} kg
            </span>
          </div>
        )}
      </div>

      {isLoading && <div className="skeleton h-56 w-full" />}

      {!isLoading && !hasData && (
        <EmptyState
          title="No weight logged yet"
          message="Log your weight to start seeing your trend here."
        />
      )}

      {!isLoading && hasData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="h-56 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                width={40}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              {targetWeight && (
                <ReferenceLine
                  y={targetWeight}
                  stroke="var(--color-primary-hover)"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--color-primary)"
                strokeWidth={2.5}
                fill="url(#weightFill)"
                dot={{ r: 3, fill: 'var(--color-primary)', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--color-primary-hover)', strokeWidth: 0 }}
                isAnimationActive
                animationDuration={400}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}

WeightChart.propTypes = {
  entries: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      weight: PropTypes.number,
    })
  ).isRequired,
  targetWeight: PropTypes.number,
  isLoading: PropTypes.bool,
};

WeightChart.defaultProps = {
  targetWeight: null,
  isLoading: false,
};

export default WeightChart;