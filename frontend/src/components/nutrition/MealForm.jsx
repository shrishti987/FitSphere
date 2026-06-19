import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const MACRO_FIELDS = [
  { key: 'calories', label: 'Calories', unit: 'kcal', min: 0, step: 1 },
  { key: 'protein', label: 'Protein', unit: 'g', min: 0, step: 0.1 },
  { key: 'carbs', label: 'Carbs', unit: 'g', min: 0, step: 0.1 },
  { key: 'fat', label: 'Fat', unit: 'g', min: 0, step: 0.1 },
];

function buildInitialFields(meal) {
  if (meal) {
    return {
      name: meal.name || '',
      mealType: meal.mealType || 'breakfast',
      calories: meal.calories ?? '',
      protein: meal.protein ?? '',
      carbs: meal.carbs ?? '',
      fat: meal.fat ?? '',
    };
  }
  return { name: '', mealType: 'breakfast', calories: '', protein: '', carbs: '', fat: '' };
}

function validate(fields) {
  const errors = {};
  if (!fields.name.trim()) errors.name = 'Meal name is required.';
  MACRO_FIELDS.forEach(({ key, label }) => {
    if (fields[key] === '' || Number.isNaN(Number(fields[key]))) {
      errors[key] = `Enter a valid ${label.toLowerCase()} value.`;
    } else if (Number(fields[key]) < 0) {
      errors[key] = `${label} cannot be negative.`;
    }
  });
  return errors;
}

function MealForm({ meal, isSaving, onSubmit, onCancel }) {
  const [fields, setFields] = useState(() => buildInitialFields(meal));
  const [errors, setErrors] = useState({});
  const isEditMode = Boolean(meal);

  useEffect(() => {
    setFields(buildInitialFields(meal));
    setErrors({});
  }, [meal]);

  const handleChange = (field) => (event) => {
    setFields((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(fields);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onSubmit({
      name: fields.name.trim(),
      mealType: fields.mealType,
      calories: Math.round(Number(fields.calories)),
      protein: Math.round(Number(fields.protein) * 10) / 10,
      carbs: Math.round(Number(fields.carbs) * 10) / 10,
      fat: Math.round(Number(fields.fat) * 10) / 10,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <h2 className="text-lg font-semibold text-[var(--color-text)]">
        {isEditMode ? 'Edit meal' : 'Log a meal'}
      </h2>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="meal-name" className="text-sm font-medium text-[var(--color-text)]">
          Meal name
        </label>
        <input
          id="meal-name"
          type="text"
          value={fields.name}
          onChange={handleChange('name')}
          placeholder="e.g. Grilled chicken with rice"
          className={[
            'w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
            errors.name
              ? 'border-[var(--color-danger)]'
              : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
          ].join(' ')}
        />
        {errors.name && <span className="text-xs text-[var(--color-danger)]">{errors.name}</span>}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-[var(--color-text)]">Meal type</span>
        <div className="flex gap-2">
          {MEAL_TYPES.map((type) => {
            const isActive = fields.mealType === type.value;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => setFields((current) => ({ ...current, mealType: type.value }))}
                className={[
                  'flex-1 rounded-xl border py-2 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]',
                ].join(' ')}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {MACRO_FIELDS.map(({ key, label, unit, min, step }) => (
          <div key={key} className="flex flex-col gap-1.5">
            <label htmlFor={`meal-${key}`} className="text-sm font-medium text-[var(--color-text)]">
              {label}
              <span className="ml-1 text-xs font-normal text-[var(--color-text-muted)]">({unit})</span>
            </label>
            <input
              id={`meal-${key}`}
              type="number"
              min={min}
              step={step}
              value={fields[key]}
              onChange={handleChange(key)}
              placeholder="0"
              className={[
                'w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
                errors[key]
                  ? 'border-[var(--color-danger)]'
                  : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
              ].join(' ')}
            />
            {errors[key] && <span className="text-xs text-[var(--color-danger)]">{errors[key]}</span>}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
        >
          Cancel
        </button>
        <motion.button
          type="submit"
          disabled={isSaving}
          whileHover={!isSaving ? { scale: 1.02 } : {}}
          whileTap={!isSaving ? { scale: 0.97 } : {}}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving…' : isEditMode ? 'Save changes' : 'Log meal'}
        </motion.button>
      </div>
    </form>
  );
}

MealForm.propTypes = {
  meal: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    mealType: PropTypes.string,
    calories: PropTypes.number,
    protein: PropTypes.number,
    carbs: PropTypes.number,
    fat: PropTypes.number,
  }),
  isSaving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

MealForm.defaultProps = {
  meal: null,
  isSaving: false,
};

export default MealForm;