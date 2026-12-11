import NotificationItem from "./NotificationItem"

export default function NotificationList({ notifications = [], markAsRead }) {
  return (
    <div>
      {notifications.length > 0 ? (
        notifications.map((item) => (
          <NotificationItem
            key={item.id}
            notification={item}
            markAsRead={markAsRead}
          />
        ))
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <p className="text-xl font-semibold">No notifications yet</p>
          <p className="mt-2 text-muted-foreground">
            You're all caught up! We'll let you know when something happens.
          </p>
        </div>
      )}
    </div>
  );
}