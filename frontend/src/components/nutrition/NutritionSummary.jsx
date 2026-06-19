import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

function NutritionSummary({ totals, targets, remaining, percentOfTarget }) {
  const caloriePercent = Math.min(100, percentOfTarget.calories);
  const isOverTarget = totals.calories > targets.calorieTarget && targets.calorieTarget > 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
        Daily Summary
      </h3>

      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-3xl font-bold text-[var(--color-text)]">{totals.calories}</span>
            {targets.calorieTarget > 0 && (
              <span className="ml-1.5 text-sm text-[var(--color-text-secondary)]">
                / {targets.calorieTarget} kcal
              </span>
            )}
          </div>
          {isOverTarget && (
            <span className="text-xs font-medium text-[var(--color-danger)]">
              +{totals.calories - targets.calorieTarget} over
            </span>
          )}
          {!isOverTarget && targets.calorieTarget > 0 && (
            <span className="text-xs text-[var(--color-text-muted)]">
              {remaining.calories} kcal left
            </span>
          )}
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${caloriePercent}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={[
              'h-full rounded-full',
              isOverTarget ? 'bg-[var(--color-danger)]' : 'bg-[var(--color-primary)]',
            ].join(' ')}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Protein', consumed: totals.protein, target: targets.proteinTarget, percent: percentOfTarget.protein, color: '#FF7A00' },
          { label: 'Carbs', consumed: totals.carbs, target: targets.carbsTarget, percent: percentOfTarget.carbs, color: '#6ea8fe' },
          { label: 'Fat', consumed: totals.fat, target: targets.fatTarget, percent: percentOfTarget.fat, color: '#2ecc71' },
        ].map((macro) => (
          <div
            key={macro.label}
            className="flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--color-text-muted)]">{macro.label}</span>
              <span className="text-xs font-medium" style={{ color: macro.color }}>
                {Math.min(100, macro.percent)}%
              </span>
            </div>
            <span className="text-base font-bold text-[var(--color-text)]">
              {macro.consumed}
              <span className="text-xs font-normal text-[var(--color-text-muted)]">g</span>
            </span>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-card)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, macro.percent)}%` }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: macro.color }}
              />
            </div>
            {macro.target > 0 && (
              <span className="text-xs text-[var(--color-text-muted)]">
                of {macro.target}g
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

NutritionSummary.propTypes = {
  totals: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
  targets: PropTypes.shape({
    calorieTarget: PropTypes.number.isRequired,
    proteinTarget: PropTypes.number.isRequired,
    carbsTarget: PropTypes.number.isRequired,
    fatTarget: PropTypes.number.isRequired,
  }).isRequired,
  remaining: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
  percentOfTarget: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
};

export default NutritionSummary;