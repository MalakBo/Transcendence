import express from "express";

import { getEvent, createEvent, getEventById, updateEvent, deleteEvent } from "./event.controller.js";
import { protect, authorizeRoles} from "../profiles/auth.middleware.js";
import checkEvent, { checkUpdateEvent } from "../../middleware/validate.middleware.js";

const router = express.Router();

router.post("/create-event", protect, authorizeRoles("ORGANIZER"), checkEvent, createEvent); // done
router.get("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEvent); // done
router.get("/:id", protect, authorizeRoles("ORGANIZER"), getEventById); // done
router.patch("/:id", protect, authorizeRoles("ORGANIZER"), checkUpdateEvent, updateEvent); // done
router.delete("/:id", protect, authorizeRoles("ORGANIZER"), deleteEvent);

export default router;