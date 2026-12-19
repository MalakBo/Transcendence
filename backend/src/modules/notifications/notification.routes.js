import { Router } from "express";

import { protect as auth } from "../../middleware/auth.middleware.js";
import * as n from "./notification.controller.js";

const router = Router();
router.get("/unread-count", auth, n.UnreadNotifications);
router.get("/", auth, n.Notifications);
router.patch("/:id/read", auth, n.markAsRead);

export default router;