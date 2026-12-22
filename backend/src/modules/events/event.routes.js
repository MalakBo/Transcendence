import express from "express";

import { getEvent, createEvent, getEventById, updateEvent, deleteEvent, updateEventImage } from "./event.controller.js";
import { protect, authorizeRoles} from "../../middleware/auth.middleware.js";
import checkEvent, { checkUpdateEvent } from "../../middleware/validate.middleware.js";
import { uploadImage } from "../../middleware/upload.middleware.js";
import { EVENT_UPLOAD_DIR } from "../../config/storage.js";

const router = express.Router();

router.post("/create-event", protect, authorizeRoles("ORGANIZER"), checkEvent, createEvent);
router.get("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEvent);
router.get("/:id", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEventById);
router.patch("/:id", protect, authorizeRoles("ORGANIZER"), checkUpdateEvent, updateEvent);
router.patch("/:id/image", protect, authorizeRoles("ORGANIZER"), uploadImage(EVENT_UPLOAD_DIR), updateEventImage);
router.delete("/:id", protect, authorizeRoles("ORGANIZER"), deleteEvent);

export default router;