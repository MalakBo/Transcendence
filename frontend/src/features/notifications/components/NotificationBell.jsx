import { Bell } from "lucide-react";
import {Button} from "../../../components/ui/button";
import { useNotifications } from "../hooks/useNotifications";

export default function NotificationBell()
{
    const { notifications, unreadCount, loading, error, markAsRead} = useNotifications();
    return (
    <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
        <Bell className="size-5" />
        {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
            </span>
        )}

    </Button>
    );
}
