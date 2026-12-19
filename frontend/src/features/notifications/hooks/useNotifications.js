import { useState, useEffect, useRef, useCallback } from "react";
import { apiRequest } from "../../../services/api.js";
import { subscribeToNotifications } from "../services/notificationSocket.js";

export function useNotifications()
{
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const processingIds = useRef(new Set());
    useEffect(() =>{
        const fetchNotifications = async() => {
            try {
                const data = await apiRequest('/api/notifications');
                setNotifications(data);
            } catch(err){
                setError(err.message);
            }finally {
          setLoading(false);
        }
        };
        fetchNotifications();
    }, []);

    useEffect(() =>{
        const fetchUnreadCount = async() => {
            try {
                const data = await apiRequest('/api/notifications/unread-count');
                setUnreadCount(data.count);
            } catch(err){
                setError(err.message);
            }
        };
        fetchUnreadCount();
    }, []);

    useEffect(() => {
        const unsubscribe = subscribeToNotifications((newNotification) => {
          setNotifications((prev) =>
            prev.some((n) => n.id === newNotification.id)
              ? prev
              : [newNotification, ...prev]
          );
          setUnreadCount((c) => c + 1);
        });
        return unsubscribe;
    }, []);

    const markAsRead = useCallback(async (notificationId) => {
        if (processingIds.current.has(notificationId)) return;
        processingIds.current.add(notificationId);
        try {
          await apiRequest(`/api/notifications/${notificationId}/read`, { method: "PATCH" });
          setNotifications((prev) =>
            prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
          );
          setUnreadCount((c) => Math.max(0, c - 1));
        } catch (err) {
          setError(err.message);
        } finally {
          processingIds.current.delete(notificationId);
        }
}, []);

    return {
        notifications,
        unreadCount,
        loading,
        error,
        markAsRead
};
}