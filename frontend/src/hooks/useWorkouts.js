import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import workoutService from '../services/workout.service';
import { useToastContext } from '../context/ToastContext';

function getMonthRange(referenceDate = new Date()) {
  const startDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  const endDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0);
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
}

/**
 * useWorkouts
 *
 * Manages scheduled/logged workouts within a date range (for calendar
 * views) along with the shared exercise catalog used to build them. Each
 * Workout embeds its own exercise entries (a reference to a catalog
 * Exercise plus that workout's sets/reps/weight/duration) rather than
 * Exercise documents holding any per-workout data themselves.
 */
export function useWorkouts(initialRange = getMonthRange()) {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  const [dateRange, setDateRange] = useState(initialRange);
  const [workouts, setWorkouts] = useState([]);
  const [isLoadingWorkouts, setIsLoadingWorkouts] = useState(false);
  const [workoutsError, setWorkoutsError] = useState(null);

  const [isSavingWorkout, setIsSavingWorkout] = useState(false);
  const [isCompletingWorkout, setIsCompletingWorkout] = useState(false);

  const [exerciseCatalog, setExerciseCatalog] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [catalogError, setCatalogError] = useState(null);
  const hasFetchedCatalogRef = useRef(false);

  const fetchWorkouts = useCallback(
    async (range = dateRange) => {
      setIsLoadingWorkouts(true);
      setWorkoutsError(null);
      try {
        const { workouts: fetchedWorkouts } = await workoutService.getWorkouts(range);
        setWorkouts(fetchedWorkouts);
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load your workouts.';
        setWorkoutsError(message);
        showErrorToast(message);
      } finally {
        setIsLoadingWorkouts(false);
      }
    },
    [dateRange, showErrorToast]
  );

  useEffect(() => {
    fetchWorkouts(dateRange);
  }, [dateRange, fetchWorkouts]);

  const changeDateRange = useCallback((nextRange) => {
    setDateRange(nextRange);
  }, []);

  const goToMonth = useCallback((referenceDate) => {
    setDateRange(getMonthRange(referenceDate));
  }, []);

  const fetchExerciseCatalog = useCallback(
    async (force = false) => {
      if (hasFetchedCatalogRef.current && !force) return exerciseCatalog;

      setIsLoadingCatalog(true);
      setCatalogError(null);
      try {
        const { exercises } = await workoutService.getExerciseCatalog();
        setExerciseCatalog(exercises);
        hasFetchedCatalogRef.current = true;
        return exercises;
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load the exercise library.';
        setCatalogError(message);
        showErrorToast(message);
        return [];
      } finally {
        setIsLoadingCatalog(false);
      }
    },
    [exerciseCatalog, showErrorToast]
  );

  const searchExerciseCatalog = useCallback(
    (query, muscleGroup = null) => {
      const normalizedQuery = query?.trim().toLowerCase() || '';
      return exerciseCatalog.filter((exercise) => {
        const matchesQuery = normalizedQuery
          ? exercise.name.toLowerCase().includes(normalizedQuery)
          : true;
        const matchesMuscleGroup = muscleGroup ? exercise.muscleGroup === muscleGroup : true;
        return matchesQuery && matchesMuscleGroup;
      });
    },
    [exerciseCatalog]
  );

  const createWorkout = useCallback(
    async (payload) => {
      setIsSavingWorkout(true);
      try {
        const { workout } = await workoutService.createWorkout(payload);
        setWorkouts((currentWorkouts) =>
          [...currentWorkouts, workout].sort(
            (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
          )
        );
        showSuccessToast('Workout scheduled.');
        return workout;
      } catch (createError) {
        const message = createError?.message || 'Unable to create this workout.';
        showErrorToast(message);
        throw createError;
      } finally {
        setIsSavingWorkout(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const updateWorkout = useCallback(
    async (workoutId, updates) => {
      setIsSavingWorkout(true);
      try {
        const { workout } = await workoutService.updateWorkout(workoutId, updates);
        setWorkouts((currentWorkouts) =>
          currentWorkouts.map((existingWorkout) =>
            existingWorkout.id === workoutId ? workout : existingWorkout
          )
        );
        showSuccessToast('Workout updated.');
        return workout;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to update this workout.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingWorkout(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const deleteWorkout = useCallback(
    async (workoutId) => {
      const previousWorkouts = workouts;
      setWorkouts((currentWorkouts) =>
        currentWorkouts.filter((workout) => workout.id !== workoutId)
      );
      try {
        await workoutService.deleteWorkout(workoutId);
        showSuccessToast('Workout deleted.');
      } catch (deleteError) {
        setWorkouts(previousWorkouts);
        const message = deleteError?.message || 'Unable to delete this workout.';
        showErrorToast(message);
        throw deleteError;
      }
    },
    [workouts, showSuccessToast, showErrorToast]
  );

  const completeWorkout = useCallback(
    async (workoutId, completionData = {}) => {
      setIsCompletingWorkout(true);
      const previousWorkouts = workouts;

      setWorkouts((currentWorkouts) =>
        currentWorkouts.map((workout) =>
          workout.id === workoutId
            ? { ...workout, isCompleted: true, completedAt: new Date().toISOString() }
            : workout
        )
      );

      try {
        const { workout } = await workoutService.completeWorkout(workoutId, completionData);
        setWorkouts((currentWorkouts) =>
          currentWorkouts.map((existingWorkout) =>
            existingWorkout.id === workoutId ? workout : existingWorkout
          )
        );
        showSuccessToast('Workout marked complete. Nice work.');
        return workout;
      } catch (completeError) {
        setWorkouts(previousWorkouts);
        const message = completeError?.message || 'Unable to mark this workout complete.';
        showErrorToast(message);
        throw completeError;
      } finally {
        setIsCompletingWorkout(false);
      }
    },
    [workouts, showSuccessToast, showErrorToast]
  );

  const upcomingWorkouts = useMemo(() => {
    const now = new Date();
    return workouts
      .filter((workout) => !workout.isCompleted && new Date(workout.scheduledDate) >= now)
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  }, [workouts]);

  const completedWorkouts = useMemo(
    () => workouts.filter((workout) => workout.isCompleted),
    [workouts]
  );

  const getWorkoutsForDate = useCallback(
    (date) => {
      const targetDateString = new Date(date).toISOString().split('T')[0];
      return workouts.filter((workout) => {
        const workoutDateString = new Date(workout.scheduledDate).toISOString().split('T')[0];
        return workoutDateString === targetDateString;
      });
    },
    [workouts]
  );

  return {
    dateRange,
    workouts,
    upcomingWorkouts,
    completedWorkouts,
    isLoadingWorkouts,
    workoutsError,
    isSavingWorkout,
    isCompletingWorkout,
    exerciseCatalog,
    isLoadingCatalog,
    catalogError,
    changeDateRange,
    goToMonth,
    fetchWorkouts,
    fetchExerciseCatalog,
    searchExerciseCatalog,
    createWorkout,
    updateWorkout,
    deleteWorkout,
    completeWorkout,
    getWorkoutsForDate,
  };
}

export default useWorkouts;