import express from "express";
// by basma
import bookingRoutes from "./modules/bookings/booking.routes.js";
import cors from "cors";
// Think of app as the central object that organizes your backend's HTTP behavior.
import authRoutes from "./modules/auth/auth.routes.js";
import friendshipRoutes from "./modules/friendship/friendship.routes.js";
import providerAreaRoutes from "./modules/profiles/provider.routes.js";
import providerRoutes from "./modules/providers/provider.routes.js";
import organiserRoutes from "./modules/profiles/organiser.routes.js";
import 'temporal-polyfill/full/global'
import cookieParser from "cookie-parser";
// by fatyy
import eventRoutes from "./modules/events/event.routes.js";
//chat
import chatRoutes from "./modules/chat/chat.routes.js";

// notification
import notificationRoutes from "./modules/notifications/notification.routes.js";

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
// thats what enables express to parse incoming JSON into req.body
app.use(cookieParser());
app.use(express.json());
// by basma
app.use("/api/bookings", bookingRoutes);

// by faty
app.use("/api/events", eventRoutes);


///chat
app.use("/api/chat", chatRoutes);

// Test route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventMatch API is running ",
  });
});


//Auth routes
app.use("/auth", authRoutes);

//friendship routes
app.use("/friends", friendshipRoutes);


//Profiles routes
app.use("/api/providers", providerRoutes);
app.use("/provider-area", providerAreaRoutes);
app.use("/api/organiser", organiserRoutes);
app.use("/organiser", organiserRoutes);


//Notificatons
app.use("/api/notifications", notificationRoutes);

export default app;
