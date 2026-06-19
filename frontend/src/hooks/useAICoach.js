import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import aiCoachService from '../services/aiCoach.service';
import { useToastContext } from '../context/ToastContext';

/**
 * useAICoach
 *
 * Manages AI Coach chat sessions: fetching the list of past sessions,
 * creating new ones, loading a session's full message history, sending a
 * message and appending the assistant's full response (no streaming), and
 * deleting sessions. All network state (loading/sending/error) is tracked
 * here so chat UI components stay declarative.
 */
export function useAICoach() {
  const { error: showErrorToast } = useToastContext();

  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [isDeletingSession, setIsDeletingSession] = useState(false);

  const [sessionsError, setSessionsError] = useState(null);
  const [messagesError, setMessagesError] = useState(null);
  const [sendError, setSendError] = useState(null);

  const activeRequestRef = useRef(null);

  const activeSession = useMemo(
    () => sessions.find((session) => session.id === activeSessionId) || null,
    [sessions, activeSessionId]
  );

  const fetchSessions = useCallback(async () => {
    setIsLoadingSessions(true);
    setSessionsError(null);
    try {
      const { sessions: fetchedSessions } = await aiCoachService.getSessions();
      setSessions(fetchedSessions);
      return fetchedSessions;
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load your coaching sessions.';
      setSessionsError(message);
      showErrorToast(message);
      throw fetchError;
    } finally {
      setIsLoadingSessions(false);
    }
  }, [showErrorToast]);

  const loadSession = useCallback(
    async (sessionId) => {
      if (!sessionId) return;

      setActiveSessionId(sessionId);
      setIsLoadingMessages(true);
      setMessagesError(null);
      try {
        const { messages: sessionMessages } = await aiCoachService.getSessionById(sessionId);
        setMessages(sessionMessages);
      } catch (loadError) {
        const message = loadError?.message || 'Unable to load this conversation.';
        setMessagesError(message);
        showErrorToast(message);
        setMessages([]);
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [showErrorToast]
  );

  const startNewSession = useCallback(
    async (initialPayload = {}) => {
      setIsCreatingSession(true);
      setSessionsError(null);
      try {
        const { session } = await aiCoachService.createSession(initialPayload);
        setSessions((currentSessions) => [session, ...currentSessions]);
        setActiveSessionId(session.id);
        setMessages([]);
        return session;
      } catch (createError) {
        const message = createError?.message || 'Unable to start a new coaching session.';
        setSessionsError(message);
        showErrorToast(message);
        throw createError;
      } finally {
        setIsCreatingSession(false);
      }
    },
    [showErrorToast]
  );

  const sendMessage = useCallback(
    async (content) => {
      const trimmedContent = typeof content === 'string' ? content.trim() : '';
      if (!trimmedContent) return null;

      let sessionId = activeSessionId;

      setIsSending(true);
      setSendError(null);

      const optimisticUserMessage = {
        id: `temp-${Date.now()}`,
        role: 'user',
        content: trimmedContent,
        createdAt: new Date().toISOString(),
        isPending: true,
      };

      setMessages((currentMessages) => [...currentMessages, optimisticUserMessage]);

      try {
        if (!sessionId) {
          const { session } = await aiCoachService.createSession({});
          setSessions((currentSessions) => [session, ...currentSessions]);
          sessionId = session.id;
          setActiveSessionId(sessionId);
        }

        const requestId = `${sessionId}-${Date.now()}`;
        activeRequestRef.current = requestId;

        const { userMessage, assistantMessage, session: updatedSession } =
          await aiCoachService.sendMessage(sessionId, trimmedContent);

        if (activeRequestRef.current !== requestId) {
          return null;
        }

        setMessages((currentMessages) => {
          const withoutOptimistic = currentMessages.filter(
            (message) => message.id !== optimisticUserMessage.id
          );
          return [...withoutOptimistic, userMessage, assistantMessage];
        });

        if (updatedSession) {
          setSessions((currentSessions) =>
            currentSessions.map((session) =>
              session.id === updatedSession.id ? updatedSession : session
            )
          );
        }

        return assistantMessage;
      } catch (sendErrorCaught) {
        setMessages((currentMessages) =>
          currentMessages.filter((message) => message.id !== optimisticUserMessage.id)
        );
        const message = sendErrorCaught?.message || 'Your coach could not respond. Please try again.';
        setSendError(message);
        showErrorToast(message);
        throw sendErrorCaught;
      } finally {
        setIsSending(false);
      }
    },
    [activeSessionId, showErrorToast]
  );

  const deleteSession = useCallback(
    async (sessionId) => {
      setIsDeletingSession(true);
      try {
        await aiCoachService.deleteSession(sessionId);
        setSessions((currentSessions) =>
          currentSessions.filter((session) => session.id !== sessionId)
        );
        if (activeSessionId === sessionId) {
          setActiveSessionId(null);
          setMessages([]);
        }
      } catch (deleteError) {
        const message = deleteError?.message || 'Unable to delete this session.';
        showErrorToast(message);
        throw deleteError;
      } finally {
        setIsDeletingSession(false);
      }
    },
    [activeSessionId, showErrorToast]
  );

  const startNewConversation = useCallback(() => {
    setActiveSessionId(null);
    setMessages([]);
    setMessagesError(null);
    setSendError(null);
  }, []);

  useEffect(() => {
    fetchSessions().catch(() => {
      // Error is already surfaced via toast and sessionsError state.
    });
  }, [fetchSessions]);

  return {
    sessions,
    activeSession,
    activeSessionId,
    messages,
    isLoadingSessions,
    isLoadingMessages,
    isSending,
    isCreatingSession,
    isDeletingSession,
    sessionsError,
    messagesError,
    sendError,
    fetchSessions,
    loadSession,
    startNewSession,
    sendMessage,
    deleteSession,
    startNewConversation,
  };
}

export default useAICoach;