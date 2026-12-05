import NotificationItem from "./NotificationItem"

export default function NotificationList({ notifications = [] })
{
    return (
        <div>
          {notifications.length > 0 ? (
                notifications.map((item) => (
                    <NotificationItem
                        key={item.id}
                        notification={item}
                    />
                ))
            ) : (
                <p>Empty.</p>
            )}
        </div>
  );
}
