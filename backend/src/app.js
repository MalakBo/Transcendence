import express from "express";
import "dotenv/config";
import "temporal-polyfill/full/global";
// by basma
import bookingRoutes from "./modules/bookings/booking.routes.js";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import oauthRoutes from "./modules/oauth/oauth.routes.js";
import friendshipRoutes from "./modules/friendship/friendship.routes.js";
import providerRoutes from "./modules/providers/provider.routes.js";
import organiserRoutes from "./modules/organisers/organiser.routes.js";
import cookieParser from "cookie-parser";
// by fatyy
import eventRoutes from "./modules/events/event.routes.js";

// chat
import chatRoutes from "./modules/chat/chat.routes.js";

// notification
import notificationRoutes from "./modules/notifications/notification.routes.js";

// pesence status
import Presenceroutes from "./modules/presence/presence.routes.js";

// photos
import { ORGANIZER_UPLOAD_DIR, EVENT_UPLOAD_DIR, PROVIDER_UPLOAD_DIR } from "./config/storage.js";

// admin
import adminRoutes from "./modules/admin/admin.routes.js";
import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";
const app = express();

// Middleware
app.use(cors({
  origin: "https://localhost:5173",
  credentials: true
}));
// this middleware parses cookies sent by the browser and makes them accessible through : req.cookies
app.use(cookieParser());
// json parser, this middleware parses incoming JSON request bodies
app.use(express.json());
// Serve public provider photos
const imageStaticOptions = {
    dotfiles: "deny",
    index: false,
    redirect: false,
    maxAge: "1d",
    setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    }
};

app.use("/uploads/organizers", express.static(ORGANIZER_UPLOAD_DIR, imageStaticOptions));
app.use("/uploads/events", express.static(EVENT_UPLOAD_DIR, imageStaticOptions));
app.use("/uploads/providers", express.static(PROVIDER_UPLOAD_DIR, imageStaticOptions));
// by basma
app.use("/api/bookings", bookingRoutes);
// by faty
app.use("/api/events", eventRoutes);
///chat
app.use("/api/chat", chatRoutes);
//presence
app.use("/api/presence", Presenceroutes);

// Test route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventMatch API is running ",
  });
});


//Auth routes
app.use("/auth", authRoutes);
app.use("/oauth", oauthRoutes);

//friendship routes
app.use("/api/friends", friendshipRoutes);


//Profiles routes
app.use("/api/providers", providerRoutes);
// app.use("/api/provider-area", providerAreaRoutes);
app.use("/api/organiser", organiserRoutes);
app.use("/api/admin", adminRoutes);

//Notificatons
app.use("/api/notifications", notificationRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;