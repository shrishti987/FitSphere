import { useCallback, useEffect, useState } from 'react';
import wellnessService from '../services/wellness.service';
import { useToastContext } from '../context/ToastContext';

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

const EMPTY_LOG_SHAPE = {
  date: null,
  sleepHours: null,
  sleepQuality: null,
  moodRating: null,
  moodNote: '',
  hydrationMl: 0,
  hydrationTargetMl: 2000,
};

/**
 * useWellness
 *
 * Manages a single WellnessLog for a selected date — sleep, mood, and
 * hydration all live together on one log per day. Each tracker section
 * (sleep / mood / hydration) is updated via its own partial-upsert call so
 * SleepTracker, MoodTracker, and HydrationTracker can each save
 * independently without needing to know about each other's fields.
 */
export function useWellness(initialDate = getTodayDateString()) {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [log, setLog] = useState(EMPTY_LOG_SHAPE);

  const [isLoadingLog, setIsLoadingLog] = useState(false);
  const [isSavingSleep, setIsSavingSleep] = useState(false);
  const [isSavingMood, setIsSavingMood] = useState(false);
  const [isSavingHydration, setIsSavingHydration] = useState(false);
  const [logError, setLogError] = useState(null);

  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  const fetchLogForDate = useCallback(
    async (date) => {
      setIsLoadingLog(true);
      setLogError(null);
      try {
        const { log: fetchedLog } = await wellnessService.getLogByDate(date);
        setLog(fetchedLog || { ...EMPTY_LOG_SHAPE, date });
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load your wellness log for this date.';
        setLogError(message);
        showErrorToast(message);
        setLog({ ...EMPTY_LOG_SHAPE, date });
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

  const updateSleep = useCallback(
    async (sleepData) => {
      setIsSavingSleep(true);
      try {
        const { log: updatedLog } = await wellnessService.updateLog(selectedDate, {
          sleepHours: sleepData.sleepHours,
          sleepQuality: sleepData.sleepQuality,
        });
        setLog(updatedLog);
        showSuccessToast('Sleep logged.');
        return updatedLog;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to save your sleep data.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingSleep(false);
      }
    },
    [selectedDate, showSuccessToast, showErrorToast]
  );

  const updateMood = useCallback(
    async (moodData) => {
      setIsSavingMood(true);
      try {
        const { log: updatedLog } = await wellnessService.updateLog(selectedDate, {
          moodRating: moodData.moodRating,
          moodNote: moodData.moodNote ?? '',
        });
        setLog(updatedLog);
        showSuccessToast('Mood logged.');
        return updatedLog;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to save your mood data.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingMood(false);
      }
    },
    [selectedDate, showSuccessToast, showErrorToast]
  );

  const addHydration = useCallback(
    async (amountMl) => {
      const previousLog = log;
      const optimisticHydration = (log.hydrationMl || 0) + amountMl;

      setLog((currentLog) => ({ ...currentLog, hydrationMl: optimisticHydration }));
      setIsSavingHydration(true);

      try {
        const { log: updatedLog } = await wellnessService.updateLog(selectedDate, {
          hydrationMl: optimisticHydration,
        });
        setLog(updatedLog);
        return updatedLog;
      } catch (updateError) {
        setLog(previousLog);
        const message = updateError?.message || 'Unable to update your water intake.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingHydration(false);
      }
    },
    [log, selectedDate, showErrorToast]
  );

  const setHydrationTarget = useCallback(
    async (targetMl) => {
      setIsSavingHydration(true);
      try {
        const { log: updatedLog } = await wellnessService.updateLog(selectedDate, {
          hydrationTargetMl: targetMl,
        });
        setLog(updatedLog);
        showSuccessToast('Hydration goal updated.');
        return updatedLog;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to update your hydration goal.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingHydration(false);
      }
    },
    [selectedDate, showSuccessToast, showErrorToast]
  );

  const fetchHistory = useCallback(
    async (startDate, endDate) => {
      setIsLoadingHistory(true);
      setHistoryError(null);
      try {
        const { logs } = await wellnessService.getLogsInRange(startDate, endDate);
        setHistory(logs);
        return logs;
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load your wellness history.';
        setHistoryError(message);
        showErrorToast(message);
        return [];
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [showErrorToast]
  );

  const hydrationPercent =
    log.hydrationTargetMl > 0
      ? Math.min(100, Math.round((log.hydrationMl / log.hydrationTargetMl) * 100))
      : 0;

  return {
    selectedDate,
    log,
    hydrationPercent,
    isLoadingLog,
    isSavingSleep,
    isSavingMood,
    isSavingHydration,
    logError,
    history,
    isLoadingHistory,
    historyError,
    changeDate,
    goToPreviousDay,
    goToNextDay,
    updateSleep,
    updateMood,
    addHydration,
    setHydrationTarget,
    fetchHistory,
    refetchLog: () => fetchLogForDate(selectedDate),
  };
}

export default useWellness;