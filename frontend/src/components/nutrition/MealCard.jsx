import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import PropTypes from 'prop-types';

const MEAL_TYPE_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

const MACRO_ITEMS = [
  { key: 'protein', label: 'Protein', color: '#FF7A00', unit: 'g' },
  { key: 'carbs', label: 'Carbs', color: '#6ea8fe', unit: 'g' },
  { key: 'fat', label: 'Fat', color: '#2ecc71', unit: 'g' },
];

function MealCard({ meal, onEdit, onDelete }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleEdit = () => {
    setIsMenuOpen(false);
    onEdit(meal);
  };

  const handleDelete = () => {
    setIsMenuOpen(false);
    onDelete(meal.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="surface-card flex flex-col gap-3 p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xs font-medium text-[var(--color-text-muted)] capitalize">
            {MEAL_TYPE_LABELS[meal.mealType] || meal.mealType}
          </span>
          <p className="mt-0.5 truncate text-sm font-semibold text-[var(--color-text)]">
            {meal.name}
          </p>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
            aria-label="Meal options"
          >
            <MoreVertical size={16} />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 z-[var(--z-dropdown)] mt-1 w-36 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg"
              >
                <button
                  type="button"
                  onClick={handleEdit}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--color-text)] transition-colors duration-150 hover:bg-[var(--color-surface)]"
                >
                  <Pencil size={13} />
                  Edit meal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--color-danger-soft)]"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-[var(--color-text)]">{meal.calories}</span>
          <span className="text-xs text-[var(--color-text-muted)]">kcal</span>
        </div>

        <div className="flex items-center gap-3">
          {MACRO_ITEMS.map((macro) => (
            <div key={macro.key} className="flex flex-col items-end">
              <span className="text-sm font-medium text-[var(--color-text)]">
                {meal[macro.key]}{macro.unit}
              </span>
              <span className="text-xs" style={{ color: macro.color }}>
                {macro.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

MealCard.propTypes = {
  meal: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    mealType: PropTypes.string.isRequired,
    calories: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default MealCard;