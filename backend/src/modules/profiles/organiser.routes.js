import express from "express";
import { protect, authorizeRoles } from "./auth.middleware.js";
import { getOrganiserProfile, updateOrganiserProfile, getMyEvents, getUpcomingEvents, getPastEvents } from "../organisers/organiser.controller.js"
import { checkData } from "../../middleware/validate.middleware.js";

const router = express.Router();

router.get("/profile", protect, authorizeRoles("ORGANIZER", "ADMIN"), getOrganiserProfile); //done
router.patch("/profile", protect, authorizeRoles("ORGANIZER", "ADMIN"), checkData, updateOrganiserProfile); //done
router.get("/profile/events", protect, authorizeRoles("ORGANIZER", "ADMIN"), getMyEvents); // done
router.get("/profile/events/upcoming", protect, authorizeRoles("ORGANIZER", "ADMIN"), getUpcomingEvents); // done
router.get("/profile/events/past", protect, authorizeRoles("ORGANIZER", "ADMIN"), getPastEvents); // done
export default router;
