export function registerNotifications(io) {
    io.on("connection", (socket) => {
        if (!socket.userId) {
            return;
        }

        socket.join(`user:${socket.userId}`);

        console.log("Notification socket connected:", socket.userId);
    });
}

export function emitNotification(io, notification) {
    io.to(`user:${notification.recipientId}`)
        .emit("notification:new", notification);
}
