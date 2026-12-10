import express from "express";

import { getEvent, createEvent, getEventById, updateEvent, deleteEvent } from "./event.controller.js";
import { protect, authorizeRoles} from "../profiles/auth.middleware.js";
import checkEvent, { checkUpdateEvent } from "../../middleware/validate.middleware.js";
import uploadEventImages from "../../middleware/uploadEventImages.js"

const router = express.Router();

router.post("/create-event", protect, authorizeRoles("ORGANIZER"), uploadEventImages.array("images", 5), checkEvent, createEvent); // done
router.get("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEvent); // done
// by basma
router.get("/:id", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getEventById); // done

router.patch("/:id", protect, authorizeRoles("ORGANIZER"), uploadEventImages.array("images", 5), checkUpdateEvent, updateEvent); // done
router.delete("/:id", protect, authorizeRoles("ORGANIZER"), deleteEvent);

export default router;