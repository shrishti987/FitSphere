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
import { ChevronDown } from 'lucide-react';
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

/**
 * Derives max-weight-lifted-per-workout for a single exercise across all
 * completed workouts that include it. Each workout's exercise entries are
 * scanned for the highest weight logged across all sets of that exercise.
 */
function deriveMaxWeightSeries(workouts, exerciseId) {
  return workouts
    .filter((workout) => workout.isCompleted)
    .map((workout) => {
      const matchingEntry = (workout.exercises || []).find(
        (entry) => entry.exerciseId === exerciseId
      );
      if (!matchingEntry || !Array.isArray(matchingEntry.sets) || matchingEntry.sets.length === 0) {
        return null;
      }
      const maxWeight = matchingEntry.sets.reduce(
        (max, set) => Math.max(max, Number(set.weight) || 0),
        0
      );
      if (maxWeight <= 0) return null;
      return { date: workout.scheduledDate, value: maxWeight };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function PerformanceChart({ workouts, exerciseCatalog, isLoading }) {
  const [selectedExerciseId, setSelectedExerciseId] = useState(
    exerciseCatalog[0]?.id ?? null
  );
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const selectedExercise = useMemo(
    () => exerciseCatalog.find((exercise) => exercise.id === selectedExerciseId) ?? null,
    [exerciseCatalog, selectedExerciseId]
  );

  const chartData = useMemo(() => {
    if (!selectedExerciseId) return [];
    return deriveMaxWeightSeries(workouts, selectedExerciseId);
  }, [workouts, selectedExerciseId]);

  const personalBest = useMemo(() => {
    if (chartData.length === 0) return null;
    return chartData.reduce((max, point) => Math.max(max, point.value), 0);
  }, [chartData]);

  const hasData = chartData.length > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
          Performance
        </h3>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsPickerOpen((open) => !open)}
            disabled={exerciseCatalog.length === 0}
            className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm text-[var(--color-text)] transition-colors duration-150 hover:border-[var(--color-border-strong)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {selectedExercise?.name ?? 'Select exercise'}
            <ChevronDown size={14} className="text-[var(--color-text-muted)]" />
          </button>

          {isPickerOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 z-[var(--z-dropdown)] mt-2 max-h-60 w-56 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-1.5 shadow-lg"
            >
              {exerciseCatalog.map((exercise) => (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => {
                    setSelectedExerciseId(exercise.id);
                    setIsPickerOpen(false);
                  }}
                  className={[
                    'block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150',
                    exercise.id === selectedExerciseId
                      ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]',
                  ].join(' ')}
                >
                  {exercise.name}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {personalBest !== null && (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-[var(--color-text)]">{personalBest}</span>
          <span className="text-sm text-[var(--color-text-secondary)]">kg personal best</span>
        </div>
      )}

      {isLoading && <div className="skeleton h-64 w-full" />}

      {!isLoading && !hasData && (
        <EmptyState
          title="No performance data"
          message="Complete a workout with this exercise to start tracking progression."
        />
      )}

      {!isLoading && hasData && (
        <motion.div
          key={selectedExerciseId}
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
                width={40}
              />
              <Tooltip content={<CustomTooltip />} />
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

PerformanceChart.propTypes = {
  workouts: PropTypes.arrayOf(
    PropTypes.shape({
      scheduledDate: PropTypes.string.isRequired,
      isCompleted: PropTypes.bool,
      exercises: PropTypes.arrayOf(
        PropTypes.shape({
          exerciseId: PropTypes.string.isRequired,
          sets: PropTypes.arrayOf(
            PropTypes.shape({
              weight: PropTypes.number,
              reps: PropTypes.number,
            })
          ),
        })
      ),
    })
  ).isRequired,
  exerciseCatalog: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  isLoading: PropTypes.bool,
};

PerformanceChart.defaultProps = {
  isLoading: false,
};

export default PerformanceChart;