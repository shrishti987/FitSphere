import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import PropTypes from 'prop-types';
import EmptyState from '../ui/EmptyState';

const RANGE_OPTIONS = [
  { key: 7, label: '7D' },
  { key: 30, label: '30D' },
];

function getDateKey(date) {
  return new Date(date).toISOString().split('T')[0];
}

function formatDateLabel(dateString, rangeDays) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  if (rangeDays <= 7) {
    return date.toLocaleDateString(undefined, { weekday: 'short' });
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Builds a fixed-length array of the last `rangeDays` days (including
 * today), each with a workout count, even for days with zero workouts —
 * a bar chart needs explicit zero-bars, not gaps, to read correctly.
 */
function buildDailyCounts(workouts, rangeDays) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const countsByDate = new Map();

  for (let i = rangeDays - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    countsByDate.set(getDateKey(date), { date: getDateKey(date), count: 0 });
  }

  workouts.forEach((workout) => {
    if (!workout.isCompleted) return;
    const key = getDateKey(workout.scheduledDate);
    if (countsByDate.has(key)) {
      countsByDate.get(key).count += 1;
    }
  });

  return Array.from(countsByDate.values());
}

function CustomTooltip({ active, payload, label, rangeDays }) {
  if (!active || !payload?.length) return null;
  const count = payload[0].value;
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 shadow-lg">
      <p className="text-xs text-[var(--color-text-muted)]">{formatDateLabel(label, rangeDays)}</p>
      <p className="text-sm font-semibold text-[var(--color-text)]">
        {count} workout{count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

function ActivityChart({ workouts, isLoading }) {
  const [rangeDays, setRangeDays] = useState(7);

  const chartData = useMemo(() => buildDailyCounts(workouts, rangeDays), [workouts, rangeDays]);
  const totalWorkouts = useMemo(
    () => chartData.reduce((total, day) => total + day.count, 0),
    [chartData]
  );
  const hasActivity = totalWorkouts > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
            Activity
          </h3>
          <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
            {totalWorkouts} workout{totalWorkouts === 1 ? '' : 's'} in the last {rangeDays} days
          </p>
        </div>

        <div className="flex gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
          {RANGE_OPTIONS.map((option) => {
            const isActive = option.key === rangeDays;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setRangeDays(option.key)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
                ].join(' ')}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && <div className="skeleton h-48 w-full" />}

      {!isLoading && !hasActivity && (
        <EmptyState
          title="No workouts logged"
          message="Complete a workout to see your activity here."
        />
      )}

      {!isLoading && hasActivity && (
        <motion.div
          key={rangeDays}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="h-48 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => formatDateLabel(value, rangeDays)}
                stroke="var(--color-text-muted)"
                tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
                interval={rangeDays > 7 ? 4 : 0}
              />
              <YAxis
                allowDecimals={false}
                stroke="var(--color-text-muted)"
                tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip content={<CustomTooltip rangeDays={rangeDays} />} cursor={{ fill: 'var(--color-surface)' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={350}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={entry.count > 0 ? 'var(--color-primary)' : 'var(--color-border)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}

ActivityChart.propTypes = {
  workouts: PropTypes.arrayOf(
    PropTypes.shape({
      scheduledDate: PropTypes.string.isRequired,
      isCompleted: PropTypes.bool,
    })
  ).isRequired,
  isLoading: PropTypes.bool,
};

ActivityChart.defaultProps = {
  isLoading: false,
};

export default ActivityChart;