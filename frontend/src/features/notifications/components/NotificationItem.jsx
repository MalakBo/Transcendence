import { useEffect, useRef } from "react";
import {
    Item,
    ItemContent,
    ItemMedia,
    ItemTitle,
    ItemDescription
} from "../../../components/ui/item"

export default function NotificationItem({ notification, markAsRead })
{
    const notificationRef = useRef(null);
    useEffect(() => {
        const element = notificationRef.current;

        if (!element || notification.isRead) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];

                if (entry.isIntersecting) {
                    markAsRead(notification.id);
                    observer.disconnect();
                }
            },
            {
                threshold: 0.5
            }
        );
        observer.observe(element);
        return () => {
            observer.disconnect();
        };

}, [notification.id, notification.isRead, markAsRead]);

    return(
        <Item ref={notificationRef}>
            <ItemMedia variant="icon">
            </ItemMedia>
                <ItemContent>
                    <ItemTitle> 
                        {notification.message}
                    </ItemTitle>
                    <ItemDescription> 
                        {notification.entityType}
                    </ItemDescription>
                </ItemContent>
        </Item>
    );
}
