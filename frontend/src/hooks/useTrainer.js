import { useCallback, useEffect, useMemo, useState } from 'react';
import trainerService from '../services/trainer.service';
import { useToastContext } from '../context/ToastContext';

/**
 * useTrainer
 *
 * Serves both sides of the trainer-client relationship:
 *
 *  - Member side: browse trainer profiles, view a single trainer's
 *    profile, and send a connection request.
 *  - Trainer side: manage the client roster (split into pending requests
 *    and active clients), approve/reject requests, end a relationship,
 *    and load a specific client's workout/nutrition/progress data for
 *    the trainer portal.
 *
 * Which side a consuming component uses depends on the current user's
 * role (see useAuth's isTrainer/isMember), but both sets of operations
 * live here together since they all operate on the same underlying
 * TrainerClient relationship.
 */
export function useTrainer() {
  const { success: showSuccessToast, error: showErrorToast } = useToastContext();

  // ---- Member-side state: browsing trainers ----
  const [trainers, setTrainers] = useState([]);
  const [isLoadingTrainers, setIsLoadingTrainers] = useState(false);
  const [trainersError, setTrainersError] = useState(null);

  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [isLoadingTrainerProfile, setIsLoadingTrainerProfile] = useState(false);

  const [isSendingRequest, setIsSendingRequest] = useState(false);

  // ---- Trainer-side state: managing the roster ----
  const [pendingClients, setPendingClients] = useState([]);
  const [activeClients, setActiveClients] = useState([]);
  const [isLoadingClients, setIsLoadingClients] = useState(false);
  const [clientsError, setClientsError] = useState(null);
  const [isUpdatingRelation, setIsUpdatingRelation] = useState(false);

  // ---- Trainer-side state: viewing a specific client's data ----
  const [clientWorkouts, setClientWorkouts] = useState([]);
  const [clientNutritionLogs, setClientNutritionLogs] = useState([]);
  const [clientProgressEntries, setClientProgressEntries] = useState([]);
  const [isLoadingClientData, setIsLoadingClientData] = useState(false);
  const [clientDataError, setClientDataError] = useState(null);

  // -------------------- Member-side actions --------------------

  const fetchTrainers = useCallback(
    async (filters = {}) => {
      setIsLoadingTrainers(true);
      setTrainersError(null);
      try {
        const { trainers: fetchedTrainers } = await trainerService.getTrainers(filters);
        setTrainers(fetchedTrainers);
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load trainers.';
        setTrainersError(message);
        showErrorToast(message);
      } finally {
        setIsLoadingTrainers(false);
      }
    },
    [showErrorToast]
  );

  const fetchTrainerProfile = useCallback(
    async (trainerId) => {
      setIsLoadingTrainerProfile(true);
      try {
        const { trainer } = await trainerService.getTrainerById(trainerId);
        setSelectedTrainer(trainer);
        return trainer;
      } catch (fetchError) {
        const message = fetchError?.message || 'Unable to load this trainer profile.';
        showErrorToast(message);
        return null;
      } finally {
        setIsLoadingTrainerProfile(false);
      }
    },
    [showErrorToast]
  );

  const sendTrainerRequest = useCallback(
    async (trainerId, message = '') => {
      setIsSendingRequest(true);
      try {
        await trainerService.requestTrainer(trainerId, message);
        showSuccessToast('Request sent. The trainer will review it shortly.');
      } catch (requestError) {
        const errorMessage = requestError?.message || 'Unable to send your request to this trainer.';
        showErrorToast(errorMessage);
        throw requestError;
      } finally {
        setIsSendingRequest(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  // -------------------- Trainer-side actions: roster --------------------

  const fetchClients = useCallback(async () => {
    setIsLoadingClients(true);
    setClientsError(null);
    try {
      const { pending, active } = await trainerService.getClients();
      setPendingClients(pending);
      setActiveClients(active);
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load your client list.';
      setClientsError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingClients(false);
    }
  }, [showErrorToast]);

  const approveClientRequest = useCallback(
    async (relationId) => {
      setIsUpdatingRelation(true);
      try {
        const { client } = await trainerService.updateClientRelation(relationId, 'active');
        setPendingClients((current) => current.filter((relation) => relation.id !== relationId));
        setActiveClients((current) => [client, ...current]);
        showSuccessToast('Client request approved.');
      } catch (updateError) {
        const message = updateError?.message || 'Unable to approve this request.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsUpdatingRelation(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const rejectClientRequest = useCallback(
    async (relationId) => {
      setIsUpdatingRelation(true);
      try {
        await trainerService.updateClientRelation(relationId, 'rejected');
        setPendingClients((current) => current.filter((relation) => relation.id !== relationId));
        showSuccessToast('Request declined.');
      } catch (updateError) {
        const message = updateError?.message || 'Unable to decline this request.';
        showErrorToast(message);
        throw updateError;
      } finally {
        setIsUpdatingRelation(false);
      }
    },
    [showSuccessToast, showErrorToast]
  );

  const endClientRelationship = useCallback(
    async (relationId) => {
      const previousActiveClients = activeClients;
      setActiveClients((current) => current.filter((relation) => relation.id !== relationId));
      try {
        await trainerService.endClientRelation(relationId);
        showSuccessToast('Client relationship ended.');
      } catch (endError) {
        setActiveClients(previousActiveClients);
        const message = endError?.message || 'Unable to end this client relationship.';
        showErrorToast(message);
        throw endError;
      }
    },
    [activeClients, showSuccessToast, showErrorToast]
  );

  // -------------------- Trainer-side actions: client data --------------------

  const loadClientData = useCallback(
    async (clientId) => {
      setIsLoadingClientData(true);
      setClientDataError(null);
      try {
        const [workoutsResult, nutritionResult, progressResult] = await Promise.all([
          trainerService.getClientWorkouts(clientId),
          trainerService.getClientNutrition(clientId),
          trainerService.getClientProgress(clientId),
        ]);
        setClientWorkouts(workoutsResult.workouts);
        setClientNutritionLogs(nutritionResult.logs);
        setClientProgressEntries(progressResult.entries);
      } catch (loadError) {
        const message = loadError?.message || "Unable to load this client's data.";
        setClientDataError(message);
        showErrorToast(message);
      } finally {
        setIsLoadingClientData(false);
      }
    },
    [showErrorToast]
  );

  const clearClientData = useCallback(() => {
    setClientWorkouts([]);
    setClientNutritionLogs([]);
    setClientProgressEntries([]);
    setClientDataError(null);
  }, []);

  const pendingRequestCount = useMemo(() => pendingClients.length, [pendingClients]);
  const activeClientCount = useMemo(() => activeClients.length, [activeClients]);

  useEffect(() => {
    return () => {
      // No persistent subscriptions to tear down; reserved for symmetry
      // with hooks that do hold intervals/listeners.
    };
  }, []);

  return {
    // Member-side
    trainers,
    isLoadingTrainers,
    trainersError,
    selectedTrainer,
    isLoadingTrainerProfile,
    isSendingRequest,
    fetchTrainers,
    fetchTrainerProfile,
    sendTrainerRequest,

    // Trainer-side: roster
    pendingClients,
    activeClients,
    pendingRequestCount,
    activeClientCount,
    isLoadingClients,
    clientsError,
    isUpdatingRelation,
    fetchClients,
    approveClientRequest,
    rejectClientRequest,
    endClientRelationship,

    // Trainer-side: client data
    clientWorkouts,
    clientNutritionLogs,
    clientProgressEntries,
    isLoadingClientData,
    clientDataError,
    loadClientData,
    clearClientData,
  };
}

export default useTrainer;