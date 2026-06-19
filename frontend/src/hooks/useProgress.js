import { useCallback, useEffect, useMemo, useState } from 'react';
import progressService from '../services/progress.service';
import { useToastContext } from '../context/ToastContext';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * Finds the entry closest to (but not after) a target number of days ago,
 * used to compute trend deltas like "weight change over the last 30 days".
 * Entries are expected sorted newest-first.
 */
function findEntryNearDaysAgo(sortedEntries, daysAgo) {
  if (sortedEntries.length === 0) return null;

  const targetTime = Date.now() - daysAgo * DAY_IN_MS;

  let closestEntry = null;
  let closestDistance = Infinity;

  sortedEntries.forEach((entry) => {
    const entryTime = new Date(entry.date).getTime();
    const distance = Math.abs(entryTime - targetTime);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestEntry = entry;
    }
  });

  return closestEntry;
}

function calculateDelta(currentValue, previousValue) {
  if (typeof currentValue !== 'number' || typeof previousValue !== 'number') return null;
  return Math.round((currentValue - previousValue) * 100) / 100;
}

/**
 * useProgress
 *
 * Manages standalone body-metric progress entries (weight, body fat
 * percentage, measurements, progress photos). These share the same
 * ProgressEntry model used for goal-linked progress, but here goalId is
 * always null/omitted — this hook is for the general tracking history
 * shown on the Analytics page, not for any single goal's progress.
 */
export function useProgress() {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  const [entries, setEntries] = useState([]);
  const [isLoadingEntries, setIsLoadingEntries] = useState(false);
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [entriesError, setEntriesError] = useState(null);

  const fetchEntries = useCallback(async () => {
    setIsLoadingEntries(true);
    setEntriesError(null);
    try {
      const { entries: fetchedEntries } = await progressService.getEntries();
      const sortedEntries = [...fetchedEntries].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setEntries(sortedEntries);
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load your progress history.';
      setEntriesError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingEntries(false);
    }
  }, [showErrorToast]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const addEntry = useCallback(
    async (payload) => {
      setIsSavingEntry(true);
      try {
        const { entry } = await progressService.createEntry(payload);
        setEntries((currentEntries) =>
          [entry, ...currentEntries].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
        );
        showSuccessToast('Progress logged.');
        return entry;
      } catch (createError) {
        const message = createError?.message || 'Unable to log this entry.';
        showErrorToast(message);
        throw createError;
      } finally {
        setIsSavingEntry(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const updateEntry = useCallback(
    async (entryId, updates) => {
      setIsSavingEntry(true);
      try {
        const { entry } = await progressService.updateEntry(entryId, updates);
        setEntries((currentEntries) =>
          currentEntries
            .map((existingEntry) => (existingEntry.id === entryId ? entry : existingEntry))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        );
        showSuccessToast('Entry updated.');
        return entry;
      } catch (updateError) {
        const message = updateError?.message || 'Unable to update this entry.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsSavingEntry(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const deleteEntry = useCallback(
    async (entryId) => {
      const previousEntries = entries;
      setEntries((currentEntries) => currentEntries.filter((entry) => entry.id !== entryId));
      try {
        await progressService.deleteEntry(entryId);
        showSuccessToast('Entry deleted.');
      } catch (deleteError) {
        setEntries(previousEntries);
        const message = deleteError?.message || 'Unable to delete this entry.';
        showErrorToast(message);
        throw deleteError;
      }
    },
    [entries, showSuccessToast, showErrorToast]
  );

  const latestEntry = useMemo(() => entries[0] || null, [entries]);

  const trends = useMemo(() => {
    if (entries.length === 0 || !latestEntry) {
      return {
        weightChange7d: null,
        weightChange30d: null,
        bodyFatChange30d: null,
      };
    }

    const entryNear7d = findEntryNearDaysAgo(entries, 7);
    const entryNear30d = findEntryNearDaysAgo(entries, 30);

    return {
      weightChange7d: calculateDelta(latestEntry.weight, entryNear7d?.weight),
      weightChange30d: calculateDelta(latestEntry.weight, entryNear30d?.weight),
      bodyFatChange30d: calculateDelta(latestEntry.bodyFatPercent, entryNear30d?.bodyFatPercent),
    };
  }, [entries, latestEntry]);

  const getEntriesInRange = useCallback(
    (startDate, endDate) =>
      entries.filter((entry) => {
        const entryTime = new Date(entry.date).getTime();
        return entryTime >= new Date(startDate).getTime() && entryTime <= new Date(endDate).getTime();
      }),
    [entries]
  );

  const getChartSeries = useCallback(
    (field) =>
      [...entries]
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map((entry) => ({
          date: entry.date,
          value: entry[field] ?? null,
        }))
        .filter((point) => point.value !== null),
    [entries]
  );

  return {
    entries,
    latestEntry,
    trends,
    isLoadingEntries,
    isSavingEntry,
    entriesError,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntriesInRange,
    getChartSeries,
  };
}

export default useProgress;