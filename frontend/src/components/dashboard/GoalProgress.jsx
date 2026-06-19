import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Target, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import EmptyState from '../ui/EmptyState';

const MAX_GOALS_SHOWN = 4;

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
};

function GoalProgress({ goals, loadGoalProgress, getGoalProgressPercent, isLoadingGoals }) {
  const activeGoals = useMemo(
    () =>
      goals
        .filter((goal) => !goal.isCompleted)
        .sort((a, b) => {
          if (a.isOverdue && !b.isOverdue) return -1;
          if (!a.isOverdue && b.isOverdue) return 1;
          return new Date(a.targetDate || 0).getTime() - new Date(b.targetDate || 0).getTime();
        })
        .slice(0, MAX_GOALS_SHOWN),
    [goals]
  );

  useEffect(() => {
    activeGoals.forEach((goal) => {
      loadGoalProgress(goal.id);
    });
    // Only re-run when the set of visible goal IDs actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGoals.map((goal) => goal.id).join(',')]);

  const hasGoals = activeGoals.length > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
          Active Goals
        </h3>
        <Link
          to="/goals"
          className="flex items-center gap-1 text-sm text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {isLoadingGoals && (
        <div className="flex flex-col gap-4">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="skeleton h-14 w-full" />
          ))}
        </div>
      )}

      {!isLoadingGoals && !hasGoals && (
        <EmptyState
          icon={Target}
          title="No active goals"
          message="Set a goal to start tracking your progress."
          actionLabel="Create a goal"
          actionTo="/goals"
        />
      )}

      {!isLoadingGoals && hasGoals && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-4"
        >
          {activeGoals.map((goal) => {
            const percent = getGoalProgressPercent(goal.id);
            return (
              <motion.div key={goal.id} variants={itemVariants} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[var(--color-text)]">
                    {goal.title}
                  </span>
                  <span
                    className={[
                      'shrink-0 text-xs font-semibold',
                      goal.isOverdue ? 'text-[var(--color-danger)]' : 'text-[var(--color-text-secondary)]',
                    ].join(' ')}
                  >
                    {percent}%
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className={[
                      'h-full rounded-full',
                      goal.isOverdue ? 'bg-[var(--color-danger)]' : 'bg-[var(--color-primary)]',
                    ].join(' ')}
                  />
                </div>

                {goal.isOverdue && (
                  <span className="text-xs text-[var(--color-danger)]">Past target date</span>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

GoalProgress.propTypes = {
  goals: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      isCompleted: PropTypes.bool,
      isOverdue: PropTypes.bool,
      targetDate: PropTypes.string,
    })
  ).isRequired,
  loadGoalProgress: PropTypes.func.isRequired,
  getGoalProgressPercent: PropTypes.func.isRequired,
  isLoadingGoals: PropTypes.bool,
};

GoalProgress.defaultProps = {
  isLoadingGoals: false,
};

export default GoalProgress;