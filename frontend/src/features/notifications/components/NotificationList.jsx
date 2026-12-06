import NotificationItem from "./NotificationItem"

export default function NotificationList({ notifications = [], markAsRead }) {
  return (
    <div>
      {notifications.length > 0 ? (
        notifications.map((item) => (
          <NotificationItem key={item.id} notification={item} markAsRead={markAsRead} />
        ))
      ) : (
        <p>No notifications yet.</p>
      )}
    </div>
  );
}
