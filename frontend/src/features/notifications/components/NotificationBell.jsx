import { Bell } from "lucide-react";
import {Button} from "../../../components/ui/button";
import { useNotifications } from "../hooks/useNotifications";
import {DropdownMenu, DropdownMenuContent, DropdownMenuTrigger} from "../../../components/ui/dropdown-menu"
import NotificationList from "./NotificationList"

export default function NotificationBell()
{
    const { notifications, unreadCount, error, markAsRead } = useNotifications();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="size-5" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                    )}

                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <h4>Notifications</h4>
                {error && (
                    <p role="alert" className="text-sm text-red-500">{error}</p>
                )}
                <div className="max-h-96 overflow-y-auto">
                    {(!error || notifications.length > 0) && (
                        <NotificationList notifications={notifications} markAsRead={markAsRead} />
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
