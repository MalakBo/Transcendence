import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { seedAdmin } from "./modules/admin/seedAdmin.js";
import { seedCategories } from "./modules/providers/seedCategories.js";
import { registerPresence } from "./modules/presence/presence.socket.js";
import { registerChat } from "./modules/chat/chat.socket.js";
import { registerNotifications } from "./modules/notifications/notification.socket.js";
import { initializeStorage } from "./config/storage.js";


const PORT = process.env.PORT || 3000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  maxHttpBufferSize: 64 * 1024,
  cors: {
    origin: "https://localhost:4430",
    credentials: true,
  },
});

registerChat(io);
registerNotifications(io);

registerPresence(io);

const start = async () => {
  try {
    await initializeStorage();

    await seedAdmin();

    await seedCategories();

    httpServer.listen(PORT, () => {
      console.log(`EventMatch API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("SERVER STARTUP ERROR:", err);
    console.error("ORIGINAL CAUSE:", err.cause);
    console.error("ERROR DETAILS:", err.meta);
    process.exit(1);
    // It terminates the Node.js process with exit code 1, indicating failure.
  }
};

start();