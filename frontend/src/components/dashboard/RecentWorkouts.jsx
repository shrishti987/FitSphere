import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import EmptyState from '../ui/EmptyState';

const MAX_WORKOUTS_SHOWN = 5;

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
};

function formatRelativeDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - compareDate.getTime()) / (24 * 60 * 60 * 1000));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function RecentWorkouts({ workouts, isLoading }) {
  const recentWorkouts = useMemo(
    () =>
      workouts
        .filter((workout) => workout.isCompleted)
        .sort((a, b) => new Date(b.completedAt || b.scheduledDate) - new Date(a.completedAt || a.scheduledDate))
        .slice(0, MAX_WORKOUTS_SHOWN),
    [workouts]
  );

  const hasWorkouts = recentWorkouts.length > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
          Recent Workouts
        </h3>
        <Link
          to="/workouts"
          className="flex items-center gap-1 text-sm text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-3">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="skeleton h-16 w-full" />
          ))}
        </div>
      )}

      {!isLoading && !hasWorkouts && (
        <EmptyState
          icon={Dumbbell}
          title="No workouts yet"
          message="Complete a workout to see it appear here."
          actionLabel="Schedule a workout"
          actionTo="/workouts"
        />
      )}

      {!isLoading && hasWorkouts && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-2"
        >
          {recentWorkouts.map((workout) => {
            const exerciseCount = workout.exercises?.length ?? 0;
            return (
              <motion.div
                key={workout.id}
                variants={itemVariants}
                whileHover={{ x: 2 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 transition-colors duration-150 hover:border-[var(--color-border-strong)]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)]">
                  <Dumbbell size={18} className="text-[var(--color-primary)]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--color-text)]">
                    {workout.title}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {exerciseCount} exercise{exerciseCount === 1 ? '' : 's'} ·{' '}
                    {formatRelativeDate(workout.completedAt || workout.scheduledDate)}
                  </p>
                </div>

                <CheckCircle2 size={18} className="shrink-0 text-[var(--color-success)]" />
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

RecentWorkouts.propTypes = {
  workouts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      isCompleted: PropTypes.bool,
      scheduledDate: PropTypes.string.isRequired,
      completedAt: PropTypes.string,
      exercises: PropTypes.array,
    })
  ).isRequired,
  isLoading: PropTypes.bool,
};

RecentWorkouts.defaultProps = {
  isLoading: false,
};

export default RecentWorkouts;