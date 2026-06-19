import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Pencil, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import PropTypes from 'prop-types';

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
};

function formatTargetDate(dateString) {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function GoalCard({ goal, progressPercent, onEdit, onDelete, onLogProgress }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const targetDateLabel = formatTargetDate(goal.targetDate);

  const handleDelete = () => {
    setIsMenuOpen(false);
    onDelete(goal.id);
  };

  const handleEdit = () => {
    setIsMenuOpen(false);
    onEdit(goal);
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
      className="surface-card relative flex flex-col gap-4 p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--color-text-secondary)]">
              {goal.category}
            </span>
            {goal.isCompleted && (
              <span className="flex items-center gap-1 rounded-full bg-[var(--color-success-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-success)]">
                <CheckCircle2 size={12} />
                Completed
              </span>
            )}
          </div>
          <h3 className="mt-2 truncate text-base font-semibold text-[var(--color-text)]">
            {goal.title}
          </h3>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
            aria-label="Goal options"
          >
            <MoreVertical size={18} />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 z-[var(--z-dropdown)] mt-1 w-40 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg"
              >
                <button
                  type="button"
                  onClick={handleEdit}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--color-text)] transition-colors duration-150 hover:bg-[var(--color-surface)]"
                >
                  <Pencil size={14} />
                  Edit goal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--color-danger-soft)]"
                >
                  <Trash2 size={14} />
                  Delete goal
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {goal.description && (
        <p className="line-clamp-2 text-sm text-[var(--color-text-secondary)]">
          {goal.description}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-muted)]">Progress</span>
          <span
            className={[
              'text-sm font-semibold',
              goal.isOverdue ? 'text-[var(--color-danger)]' : 'text-[var(--color-text)]',
            ].join(' ')}
          >
            {progressPercent}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={[
              'h-full rounded-full',
              goal.isOverdue ? 'bg-[var(--color-danger)]' : 'bg-[var(--color-primary)]',
            ].join(' ')}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3">
        <div className="flex flex-col">
          {targetDateLabel && (
            <span
              className={[
                'text-xs',
                goal.isOverdue ? 'text-[var(--color-danger)]' : 'text-[var(--color-text-muted)]',
              ].join(' ')}
            >
              {goal.isOverdue ? 'Overdue · ' : 'Target: '}
              {targetDateLabel}
            </span>
          )}
        </div>

        {!goal.isCompleted && (
          <motion.button
            type="button"
            onClick={() => onLogProgress(goal)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] transition-colors duration-150 hover:bg-[var(--color-primary-soft-strong)]"
          >
            <Plus size={13} />
            Log progress
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

GoalCard.propTypes = {
  goal: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    category: PropTypes.string.isRequired,
    targetDate: PropTypes.string,
    isCompleted: PropTypes.bool,
    isOverdue: PropTypes.bool,
  }).isRequired,
  progressPercent: PropTypes.number.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onLogProgress: PropTypes.func.isRequired,
};

export default GoalCard;