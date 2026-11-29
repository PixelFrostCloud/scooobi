"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearListenerNotifications,
  dismissListenerNotification,
  getListenerNotifications,
  markAllListenerNotificationsRead,
  setListenerNotificationRead,
  type ListenerNotification,
} from "@/lib/api";

export function useListenerNotifications(enabled: boolean) {
  const [notifications, setNotifications] = useState<ListenerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const feed = await getListenerNotifications();
      setNotifications(feed.notifications);
      setUnreadCount(feed.unreadCount);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      void refresh();
    } else {
      setNotifications([]);
      setUnreadCount(0);
      setError("");
    }
  }, [enabled, refresh]);

  const markRead = useCallback(async (id: number, read: boolean) => {
    setError("");
    try {
      const result = await setListenerNotificationRead(id, read);
      setNotifications(current => current.map(item => item.id === id ? result.notification : item));
      setUnreadCount(result.unreadCount);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this notification.");
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setError("");
    try {
      const result = await markAllListenerNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications(current => current.map(item => item.readAt ? item : { ...item, readAt }));
      setUnreadCount(result.unreadCount);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not mark notifications as read.");
    }
  }, []);

  const dismiss = useCallback(async (id: number) => {
    setError("");
    try {
      const result = await dismissListenerNotification(id);
      setNotifications(current => current.filter(item => item.id !== id));
      setUnreadCount(result.unreadCount);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this notification.");
    }
  }, []);

  const clear = useCallback(async () => {
    setError("");
    try {
      const result = await clearListenerNotifications();
      setNotifications([]);
      setUnreadCount(result.unreadCount);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not clear your notifications.");
    }
  }, []);

  return { notifications, unreadCount, loading, error, refresh, markRead, markAllRead, dismiss, clear };
}
