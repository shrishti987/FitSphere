import { useCallback, useEffect, useMemo, useState } from 'react';
import goalService from '../services/goal.service';
import { useToastContext } from '../context/ToastContext';

/**
 * Derives a 0-100 completion percentage for a goal from its target/start
 * values and the most recent linked progress entry. Goals are intentionally
 * type-agnostic here (weight, strength, habit, etc. all flow through the
 * same shape) — type-specific rendering belongs in GoalForm/GoalCard, not
 * in this calculation.
 */
function calculateProgressPercent(goal, latestEntryValue) {
  if (latestEntryValue === null || latestEntryValue === undefined) return 0;

  const { startValue, targetValue } = goal;

  if (typeof startValue !== 'number' || typeof targetValue !== 'number') return 0;
  if (targetValue === startValue) return latestEntryValue >= targetValue ? 100 : 0;

  const totalDistance = targetValue - startValue;
  const distanceCovered = latestEntryValue - startValue;
  const rawPercent = (distanceCovered / totalDistance) * 100;

  return Math.min(100, Math.max(0, Math.round(rawPercent)));
}

/**
 * useGoals
 *
 * Manages goal CRUD and per-goal progress entries. Progress entries are
 * fetched lazily per goal (not all at once) since a user may have many
 * goals but only be actively viewing one or two at a time.
 */
export function useGoals() {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  const [goals, setGoals] = useState([]);
  const [isLoadingGoals, setIsLoadingGoals] = useState(false);
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [goalsError, setGoalsError] = useState(null);

  const [progressByGoalId, setProgressByGoalId] = useState({});
  const [progressLoadingByGoalId, setProgressLoadingByGoalId] = useState({});
  const [isRecordingProgress, setIsRecordingProgress] = useState(false);

  const fetchGoals = useCallback(async () => {
    setIsLoadingGoals(true);
    setGoalsError(null);
    try {
      const { goals: fetchedGoals } = await goalService.getGoals();
      setGoals(fetchedGoals);
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load your goals.';
      setGoalsError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingGoals(false);
    }
  }, [showErrorToast]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const createGoal = useCallback(
    async (payload) => {
      setIsSavingGoal(true);
      try {
        const { goal } = await goalService.createGoal(payload);
        setGoals((currentGoals) => [goal, ...currentGoals]);
        showSuccessToast('Goal created.');
        return goal;
      } catch (createError) {
        const message = createError?.message || 'Unable to create this goal.';
        showErrorToast(message);
        throw createError;
      } finally {
        setIsSavingGoal(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const updateGoal = useCallback(
    async (goalId, updates) => {
      setIsSavingGoal(true);
      try {
        const { goal } = await goalService.updateGoal(goalId, updates);
        setGoals((currentGoals) =>
          currentGoals.map((existingGoal) => (existingGoal.id === goalId ? goal : existingGoal))
        );
        showSuccessToast('Goal updated.');
        return goal;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to update this goal.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingGoal(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const deleteGoal = useCallback(
    async (goalId) => {
      const previousGoals = goals;
      setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalId));
      try {
        await goalService.deleteGoal(goalId);
        showSuccessToast('Goal deleted.');
      } catch (deleteError) {
        setGoals(previousGoals);
        const message = deleteError?.message || 'Unable to delete this goal.';
        showErrorToast(message);
        throw deleteError;
      }
    },
    [goals, showSuccessToast, showErrorToast]
  );

  const loadGoalProgress = useCallback(
    async (goalId) => {
      setProgressLoadingByGoalId((current) => ({ ...current, [goalId]: true }));
      try {
        const { entries } = await goalService.getGoalProgress(goalId);
        setProgressByGoalId((current) => ({ ...current, [goalId]: entries }));
        return entries;
      } catch (loadError) {
        const message = loadError?.message || 'Unable to load progress for this goal.';
        showErrorToast(message);
        return [];
      } finally {
        setProgressLoadingByGoalId((current) => ({ ...current, [goalId]: false }));
      }
    },
    [showErrorToast]
  );

  const recordProgress = useCallback(
    async (goalId, entryPayload) => {
      setIsRecordingProgress(true);
      try {
        const { entry } = await goalService.addGoalProgress(goalId, entryPayload);
        setProgressByGoalId((current) => ({
          ...current,
          [goalId]: [entry, ...(current[goalId] || [])],
        }));
        showSuccessToast('Progress logged.');
        return entry;
      } catch (recordError) {
        const message = recordError?.message || 'Unable to log progress for this goal.';
        showErrorToast(message);
        throw recordError;
      } finally {
        setIsRecordingProgress(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const getProgressEntries = useCallback(
    (goalId) => progressByGoalId[goalId] || [],
    [progressByGoalId]
  );

  const isLoadingProgressForGoal = useCallback(
    (goalId) => Boolean(progressLoadingByGoalId[goalId]),
    [progressLoadingByGoalId]
  );

  const getGoalProgressPercent = useCallback(
    (goalId) => {
      const goal = goals.find((existingGoal) => existingGoal.id === goalId);
      if (!goal) return 0;

      const entries = progressByGoalId[goalId];
      if (!entries || entries.length === 0) return 0;

      const latestEntry = entries[0];
      return calculateProgressPercent(goal, latestEntry?.value);
    },
    [goals, progressByGoalId]
  );

  const goalsWithComputedStatus = useMemo(
    () =>
      goals.map((goal) => {
        const isOverdue =
          goal.targetDate && !goal.isCompleted && new Date(goal.targetDate) < new Date();
        return { ...goal, isOverdue: Boolean(isOverdue) };
      }),
    [goals]
  );

  return {
    goals: goalsWithComputedStatus,
    isLoadingGoals,
    isSavingGoal,
    goalsError,
    isRecordingProgress,
    fetchGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    loadGoalProgress,
    recordProgress,
    getProgressEntries,
    isLoadingProgressForGoal,
    getGoalProgressPercent,
  };
}

export default useGoals;