import { useCallback, useEffect, useRef, useState } from 'react';
import notificationService from '../services/notification.service';
import { useToastContext } from '../context/ToastContext';

const UNREAD_POLL_INTERVAL_MS = 30000;

/**
 * useNotifications
 *
 * Manages the notification list and an unread-count badge kept fresh via
 * polling (rather than a websocket connection). The list itself is loaded
 * on demand (e.g. when the notification panel opens), while the unread
 * count polls continuously in the background so the topbar badge stays
 * accurate even if the panel is never opened.
 */
export function useNotifications() {
  const { error: showErrorToast } = useToastContext();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingUnreadCount, setIsLoadingUnreadCount] = useState(false);
  const [listError, setListError] = useState(null);

  const pollIntervalRef = useRef(null);
  const isMountedRef = useRef(true);

  const fetchUnreadCount = useCallback(async () => {
    setIsLoadingUnreadCount(true);
    try {
      const { unreadCount: count } = await notificationService.getUnreadCount();
      if (isMountedRef.current) {
        setUnreadCount(count);
      }
    } catch (countError) {
      // Polling failures are silent by design — a transient network blip
      // on a background poll should not interrupt the user with a toast.
    } finally {
      if (isMountedRef.current) {
        setIsLoadingUnreadCount(false);
      }
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const { notifications: fetchedNotifications } = await notificationService.getNotifications();
      setNotifications(fetchedNotifications);
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load your notifications.';
      setListError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingList(false);
    }
  }, [showErrorToast]);

  const markAsRead = useCallback(
    async (notificationId) => {
      const previousNotifications = notifications;
      const wasUnread = previousNotifications.find(
        (notification) => notification.id === notificationId
      )?.isRead === false;

      setNotifications((currentNotifications) =>
        currentNotifications.map((notification) =>
          notification.id === notificationId ? { ...notification, isRead: true } : notification
        )
      );
      if (wasUnread) {
        setUnreadCount((currentCount) => Math.max(0, currentCount - 1));
      }

      try {
        await notificationService.markAsRead(notificationId);
      } catch (markError) {
        setNotifications(previousNotifications);
        if (wasUnread) {
          setUnreadCount((currentCount) => currentCount + 1);
        }
        const message = markError?.message || 'Unable to update this notification.';
        showErrorToast(message);
      }
    },
    [notifications, showErrorToast]
  );

  const markAllAsRead = useCallback(async () => {
    const previousNotifications = notifications;
    const previousUnreadCount = unreadCount;

    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) => ({ ...notification, isRead: true }))
    );
    setUnreadCount(0);

    try {
      await notificationService.markAllAsRead();
    } catch (markAllError) {
      setNotifications(previousNotifications);
      setUnreadCount(previousUnreadCount);
      const message = markAllError?.message || 'Unable to mark all notifications as read.';
      showErrorToast(message);
    }
  }, [notifications, unreadCount, showErrorToast]);

  const deleteNotification = useCallback(
    async (notificationId) => {
      const previousNotifications = notifications;
      const wasUnread = previousNotifications.find(
        (notification) => notification.id === notificationId
      )?.isRead === false;

      setNotifications((currentNotifications) =>
        currentNotifications.filter((notification) => notification.id !== notificationId)
      );
      if (wasUnread) {
        setUnreadCount((currentCount) => Math.max(0, currentCount - 1));
      }

      try {
        await notificationService.deleteNotification(notificationId);
      } catch (deleteError) {
        setNotifications(previousNotifications);
        if (wasUnread) {
          setUnreadCount((currentCount) => currentCount + 1);
        }
        const message = deleteError?.message || 'Unable to delete this notification.';
        showErrorToast(message);
      }
    },
    [notifications, showErrorToast]
  );

  // Background polling for the unread count — runs for the lifetime of
  // whatever component tree mounts this hook (typically near the app root
  // so the topbar badge stays live regardless of which page is active).
  useEffect(() => {
    isMountedRef.current = true;
    fetchUnreadCount();

    pollIntervalRef.current = setInterval(fetchUnreadCount, UNREAD_POLL_INTERVAL_MS);

    return () => {
      isMountedRef.current = false;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    isLoadingList,
    isLoadingUnreadCount,
    listError,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}

export default useNotifications;