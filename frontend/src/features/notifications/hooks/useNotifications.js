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
    const receivedIds = useRef(new Set());
    useEffect(() =>{
        const fetchNotifications = async() => {
            try {
                const data = await apiRequest('/api/notifications?limit=100');
                data.forEach((n) => receivedIds.current.add(n.id));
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
            if (receivedIds.current.has(newNotification.id))
                return;

            receivedIds.current.add(newNotification.id);

            setNotifications((prev) => [newNotification, ...prev]);

            if (!newNotification.isRead) {
                setUnreadCount((c) => c + 1);
            }
    });

    return unsubscribe;
    }, []);

    const markAsRead = useCallback(async (notificationId) => {
        if (processingIds.current.has(notificationId))
            return;
        const notification = notifications.find((n) => n.id === notificationId);
        if (!notification || notification.isRead)
            return;
        processingIds.current.add(notificationId);
        try {
            await apiRequest(`/api/notifications/${notificationId}/read`, {
                method: "PATCH"
            });
        
            setNotifications((prev) =>
                prev.map((n) =>
                    n.id === notificationId ? { ...n, isRead: true } : n
                )
            );
        
            setUnreadCount((c) => Math.max(0, c - 1));
        } catch (err) {
            setError(err.message);
        } finally {
            processingIds.current.delete(notificationId);
        }
    }, [notifications]);
    return {
        notifications,
        unreadCount,
        loading,
        error,
        markAsRead
    };
}