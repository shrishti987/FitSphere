import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Scale, Dumbbell, Apple, Repeat, Sparkles } from 'lucide-react';
import PropTypes from 'prop-types';
import useGoals from '../../hooks/useGoals';
import Modal from '../ui/Modal';

const CATEGORY_CONFIG = {
  weight: {
    label: 'Weight',
    icon: Scale,
    startLabel: 'Current weight',
    targetLabel: 'Target weight',
    unitOptions: ['kg', 'lb'],
  },
  strength: {
    label: 'Strength',
    icon: Dumbbell,
    startLabel: 'Current max',
    targetLabel: 'Target max',
    unitOptions: ['kg', 'lb'],
  },
  nutrition: {
    label: 'Nutrition',
    icon: Apple,
    startLabel: 'Current value',
    targetLabel: 'Target value',
    unitOptions: ['kcal', 'g'],
  },
  habit: {
    label: 'Habit',
    icon: Repeat,
    startLabel: 'Starting frequency',
    targetLabel: 'Target frequency',
    unitOptions: ['days/week', 'sessions/week', 'times/day'],
  },
  custom: {
    label: 'Custom',
    icon: Sparkles,
    startLabel: 'Starting value',
    targetLabel: 'Target value',
    unitOptions: [],
  },
};

const CATEGORY_KEYS = Object.keys(CATEGORY_CONFIG);

function getInitialFields(goal) {
  if (goal) {
    return {
      title: goal.title || '',
      description: goal.description || '',
      category: goal.category || 'custom',
      startValue: goal.startValue ?? '',
      targetValue: goal.targetValue ?? '',
      unit: goal.unit || '',
      targetDate: goal.targetDate ? goal.targetDate.split('T')[0] : '',
    };
  }
  return {
    title: '',
    description: '',
    category: 'weight',
    startValue: '',
    targetValue: '',
    unit: '',
    targetDate: '',
  };
}

function validate(fields) {
  const errors = {};

  if (!fields.title.trim()) {
    errors.title = 'Give your goal a name.';
  }

  if (fields.startValue === '' || Number.isNaN(Number(fields.startValue))) {
    errors.startValue = 'Enter a starting value.';
  }

  if (fields.targetValue === '' || Number.isNaN(Number(fields.targetValue))) {
    errors.targetValue = 'Enter a target value.';
  }

  if (!fields.unit.trim()) {
    errors.unit = 'Specify a unit.';
  }

  return errors;
}

function GoalForm({ isOpen, onClose, goal }) {
  const { createGoal, updateGoal, isSavingGoal } = useGoals();

  const [fields, setFields] = useState(getInitialFields(goal));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const isEditMode = Boolean(goal);
  const config = CATEGORY_CONFIG[fields.category] || CATEGORY_CONFIG.custom;

  useEffect(() => {
    if (isOpen) {
      setFields(getInitialFields(goal));
      setErrors({});
      setFormError(null);
    }
  }, [isOpen, goal]);

  const handleChange = (field) => (event) => {
    setFields((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleCategorySelect = (category) => {
    setFields((current) => ({ ...current, category, unit: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(fields);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      title: fields.title.trim(),
      description: fields.description.trim(),
      category: fields.category,
      startValue: Number(fields.startValue),
      targetValue: Number(fields.targetValue),
      unit: fields.unit.trim(),
      targetDate: fields.targetDate || null,
    };

    try {
      if (isEditMode) {
        await updateGoal(goal.id, payload);
      } else {
        await createGoal(payload);
      }
      onClose();
    } catch (submitError) {
      setFormError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          'Unable to save this goal. Please try again.'
      );
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditMode ? 'Edit Goal' : 'New Goal'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {formError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
          >
            {formError}
          </motion.div>
        )}

        <div className="grid grid-cols-5 gap-2">
          {CATEGORY_KEYS.map((key) => {
            const categoryOption = CATEGORY_CONFIG[key];
            const Icon = categoryOption.icon;
            const isSelected = fields.category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCategorySelect(key)}
                className={[
                  'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition-colors duration-150',
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]',
                ].join(' ')}
              >
                <Icon
                  size={16}
                  className={isSelected ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}
                />
                <span
                  className={[
                    'text-[0.6875rem] font-medium',
                    isSelected ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]',
                  ].join(' ')}
                >
                  {categoryOption.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium text-[var(--color-text)]">
            Goal title
          </label>
          <input
            id="title"
            type="text"
            value={fields.title}
            onChange={handleChange('title')}
            placeholder="e.g. Bench press 100kg"
            className={[
              'w-full rounded-xl border bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
              errors.title
                ? 'border-[var(--color-danger)]'
                : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
            ].join(' ')}
          />
          {errors.title && <span className="text-xs text-[var(--color-danger)]">{errors.title}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="description" className="text-sm font-medium text-[var(--color-text)]">
            Description <span className="text-[var(--color-text-muted)]">(optional)</span>
          </label>
          <textarea
            id="description"
            value={fields.description}
            onChange={handleChange('description')}
            rows={2}
            placeholder="Add any notes about this goal…"
            className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="startValue" className="text-sm font-medium text-[var(--color-text)]">
              {config.startLabel}
            </label>
            <input
              id="startValue"
              type="number"
              step="any"
              value={fields.startValue}
              onChange={handleChange('startValue')}
              className={[
                'w-full rounded-xl border bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] transition-colors duration-150 focus:outline-none',
                errors.startValue
                  ? 'border-[var(--color-danger)]'
                  : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
              ].join(' ')}
            />
            {errors.startValue && (
              <span className="text-xs text-[var(--color-danger)]">{errors.startValue}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="targetValue" className="text-sm font-medium text-[var(--color-text)]">
              {config.targetLabel}
            </label>
            <input
              id="targetValue"
              type="number"
              step="any"
              value={fields.targetValue}
              onChange={handleChange('targetValue')}
              className={[
                'w-full rounded-xl border bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] transition-colors duration-150 focus:outline-none',
                errors.targetValue
                  ? 'border-[var(--color-danger)]'
                  : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
              ].join(' ')}
            />
            {errors.targetValue && (
              <span className="text-xs text-[var(--color-danger)]">{errors.targetValue}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="unit" className="text-sm font-medium text-[var(--color-text)]">
            Unit
          </label>
          {config.unitOptions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {config.unitOptions.map((unitOption) => {
                const isSelected = fields.unit === unitOption;
                return (
                  <button
                    key={unitOption}
                    type="button"
                    onClick={() =>
                      setFields((current) => ({ ...current, unit: unitOption }))
                    }
                    className={[
                      'rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                      isSelected
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-card-hover)]',
                    ].join(' ')}
                  >
                    {unitOption}
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              id="unit"
              type="text"
              value={fields.unit}
              onChange={handleChange('unit')}
              placeholder="e.g. reps, pages, hours"
              className={[
                'w-full rounded-xl border bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
                errors.unit
                  ? 'border-[var(--color-danger)]'
                  : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
              ].join(' ')}
            />
          )}
          {errors.unit && <span className="text-xs text-[var(--color-danger)]">{errors.unit}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="targetDate" className="text-sm font-medium text-[var(--color-text)]">
            Target date <span className="text-[var(--color-text-muted)]">(optional)</span>
          </label>
          <input
            id="targetDate"
            type="date"
            value={fields.targetDate}
            onChange={handleChange('targetDate')}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] transition-colors duration-150 focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            Cancel
          </button>
          <motion.button
            type="submit"
            disabled={isSavingGoal}
            whileHover={!isSavingGoal ? { scale: 1.02 } : {}}
            whileTap={!isSavingGoal ? { scale: 0.97 } : {}}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSavingGoal ? 'Saving…' : isEditMode ? 'Save changes' : 'Create goal'}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
}

GoalForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  goal: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    category: PropTypes.string,
    startValue: PropTypes.number,
    targetValue: PropTypes.number,
    unit: PropTypes.string,
    targetDate: PropTypes.string,
  }),
};

GoalForm.defaultProps = {
  goal: null,
};

export default GoalForm;