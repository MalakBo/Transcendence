let ioInstance = null;

export function registerNotifications(io) {
    ioInstance = io;

    io.on("connection", (socket) => {
        if (!socket.userId) {
            return;
        }
        socket.join(`user:${socket.userId}`);

        console.log("Notification socket connected:", socket.userId);
    });
}

export function emitNotification(notification) {
    if (!ioInstance) return;

    ioInstance
        .to(`user:${notification.recipientId}`)
        .emit("notification:new", notification);
}  