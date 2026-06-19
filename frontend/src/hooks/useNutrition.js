import { useCallback, useEffect, useMemo, useState } from 'react';
import nutritionService from '../services/nutrition.service';
import { useToastContext } from '../context/ToastContext';

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

function sumMealField(meals, field) {
  return meals.reduce((total, meal) => total + (Number(meal[field]) || 0), 0);
}

/**
 * useNutrition
 *
 * Manages nutrition tracking for a single selected date. A NutritionLog
 * holds one day's worth of Meal entries plus that day's macro targets.
 * Switching the selected date refetches the log for that date rather than
 * keeping every date's data in memory at once.
 */
export function useNutrition(initialDate = getTodayDateString()) {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [log, setLog] = useState(null);
  const [meals, setMeals] = useState([]);
  const [targets, setTargets] = useState({
    calorieTarget: 0,
    proteinTarget: 0,
    carbsTarget: 0,
    fatTarget: 0,
  });

  const [isLoadingLog, setIsLoadingLog] = useState(false);
  const [isSavingMeal, setIsSavingMeal] = useState(false);
  const [isSavingTargets, setIsSavingTargets] = useState(false);
  const [logError, setLogError] = useState(null);

  const fetchLogForDate = useCallback(
    async (date) => {
      setIsLoadingLog(true);
      setLogError(null);
      try {
        const { log: fetchedLog } = await nutritionService.getLogByDate(date);
        setLog(fetchedLog);
        setMeals(fetchedLog?.meals || []);
        setTargets({
          calorieTarget: fetchedLog?.calorieTarget ?? 0,
          proteinTarget: fetchedLog?.proteinTarget ?? 0,
          carbsTarget: fetchedLog?.carbsTarget ?? 0,
          fatTarget: fetchedLog?.fatTarget ?? 0,
        });
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load your nutrition log for this date.';
        setLogError(message);
        showErrorToast(message);
        setMeals([]);
      } finally {
        setIsLoadingLog(false);
      }
    },
    [showErrorToast]
  );

  useEffect(() => {
    fetchLogForDate(selectedDate);
  }, [selectedDate, fetchLogForDate]);

  const changeDate = useCallback((nextDate) => {
    setSelectedDate(nextDate);
  }, []);

  const goToPreviousDay = useCallback(() => {
    setSelectedDate((currentDate) => {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - 1);
      return date.toISOString().split('T')[0];
    });
  }, []);

  const goToNextDay = useCallback(() => {
    setSelectedDate((currentDate) => {
      const date = new Date(currentDate);
      date.setDate(date.getDate() + 1);
      return date.toISOString().split('T')[0];
    });
  }, []);

  const addMeal = useCallback(
    async (mealPayload) => {
      setIsSavingMeal(true);
      try {
        const { meal } = await nutritionService.addMeal(selectedDate, mealPayload);
        setMeals((currentMeals) => [...currentMeals, meal]);
        showSuccessToast('Meal logged.');
        return meal;
      } catch (addError) {
        const message = addError?.message || 'Unable to log this meal.';
        showErrorToast(message);
        throw addError;
      } finally {
        setIsSavingMeal(false);
      }
    },
    [selectedDate, showSuccessToast, showErrorToast]
  );

  const updateMeal = useCallback(
    async (mealId, updates) => {
      setIsSavingMeal(true);
      try {
        const { meal } = await nutritionService.updateMeal(mealId, updates);
        setMeals((currentMeals) =>
          currentMeals.map((existingMeal) => (existingMeal.id === mealId ? meal : existingMeal))
        );
        showSuccessToast('Meal updated.');
        return meal;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to update this meal.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingMeal(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const deleteMeal = useCallback(
    async (mealId) => {
      const previousMeals = meals;
      setMeals((currentMeals) => currentMeals.filter((meal) => meal.id !== mealId));
      try {
        await nutritionService.deleteMeal(mealId);
        showSuccessToast('Meal removed.');
      } catch (deleteError) {
        setMeals(previousMeals);
        const message = deleteError?.message || 'Unable to remove this meal.';
        showErrorToast(message);
        throw deleteError;
      }
    },
    [meals, showSuccessToast, showErrorToast]
  );

  const updateTargets = useCallback(
    async (newTargets) => {
      setIsSavingTargets(true);
      try {
        const { targets: savedTargets } = await nutritionService.updateTargets(newTargets);
        setTargets(savedTargets);
        showSuccessToast('Nutrition targets updated.');
        return savedTargets;
      } catch (targetsError) {
        const message = targetsError?.message || 'Unable to update your nutrition targets.';
        showErrorToast(message);
        throw targetsError;
      } finally {
        setIsSavingTargets(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const totals = useMemo(
    () => ({
      calories: sumMealField(meals, 'calories'),
      protein: sumMealField(meals, 'protein'),
      carbs: sumMealField(meals, 'carbs'),
      fat: sumMealField(meals, 'fat'),
    }),
    [meals]
  );

  const remaining = useMemo(
    () => ({
      calories: Math.max(0, targets.calorieTarget - totals.calories),
      protein: Math.max(0, targets.proteinTarget - totals.protein),
      carbs: Math.max(0, targets.carbsTarget - totals.carbs),
      fat: Math.max(0, targets.fatTarget - totals.fat),
    }),
    [targets, totals]
  );

  const percentOfTarget = useMemo(
    () => ({
      calories: targets.calorieTarget > 0 ? Math.round((totals.calories / targets.calorieTarget) * 100) : 0,
      protein: targets.proteinTarget > 0 ? Math.round((totals.protein / targets.proteinTarget) * 100) : 0,
      carbs: targets.carbsTarget > 0 ? Math.round((totals.carbs / targets.carbsTarget) * 100) : 0,
      fat: targets.fatTarget > 0 ? Math.round((totals.fat / targets.fatTarget) * 100) : 0,
    }),
    [targets, totals]
  );

  return {
    selectedDate,
    log,
    meals,
    targets,
    totals,
    remaining,
    percentOfTarget,
    isLoadingLog,
    isSavingMeal,
    isSavingTargets,
    logError,
    changeDate,
    goToPreviousDay,
    goToNextDay,
    addMeal,
    updateMeal,
    deleteMeal,
    updateTargets,
    refetchLog: () => fetchLogForDate(selectedDate),
  };
}

export default useNutrition;