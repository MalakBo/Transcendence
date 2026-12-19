import express from "express";

import { getEvent, createEvent, getEventById, updateEvent, deleteEvent, updateEventImage } from "./event.controller.js";
import { protect, authorizeRoles} from "../../middleware/auth.middleware.js";
import checkEvent, { checkUpdateEvent } from "../../middleware/validate.middleware.js";
import uploadEventImages from "../../middleware/uploadEventImages.js"

const router = express.Router();

router.post("/create-event", protect, authorizeRoles("ORGANIZER"), uploadEventImages.array("images", 5), checkEvent, createEvent); // done
router.get("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEvent); // done
router.get("/:id", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEventById); // done
router.patch("/:id", protect, authorizeRoles("ORGANIZER"), uploadEventImages.array("images", 5), checkUpdateEvent, updateEvent); // done
router.patch("/:id/images", protect, authorizeRoles("ORGANIZER"), uploadEventImages.single("image"), updateEventImage);
router.delete("/:id", protect, authorizeRoles("ORGANIZER"), deleteEvent);

export default router;