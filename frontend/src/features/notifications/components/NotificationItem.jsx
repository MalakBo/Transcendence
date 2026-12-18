import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Item, ItemContent, ItemTitle, ItemDescription } from "../../../components/ui/item";

// Where each kind of notification leads. Replace "/" with your real routes.
const targets = { BOOKING: "/bookings", EVENT: "/", SERVICE: "/" };

function timeAgo(value) {
    const s = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return `${Math.floor(s / 86400)} d ago`;
}

export default function NotificationItem({ notification, markAsRead }) {
    const ref = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const element = ref.current;
        if (!element || notification.isRead) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    markAsRead(notification.id);
                    observer.disconnect();
                }
            },
            { threshold: 0.5 }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [notification.id, notification.isRead, markAsRead]);

    const open = () => navigate(targets[notification.entityType] ?? "/");

    return (
        <Item
            ref={ref}
            role="link"
            tabIndex={0}
            className="cursor-pointer"
            onClick={open}
            onKeyDown={(e) => e.key === "Enter" && open()}
        >
            <ItemContent>
                <ItemTitle>{notification.message}</ItemTitle>
                <ItemDescription>{timeAgo(notification.createdAt)}</ItemDescription>
            </ItemContent>
        </Item>
    );
}
