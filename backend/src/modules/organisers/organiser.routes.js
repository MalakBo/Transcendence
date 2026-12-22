import express from "express";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import { getOrganiserProfile, updateOrganiserProfile, getMyEvents, getUpcomingEvents,
    getPastEvents, uploadOrganiserAvatar, uploadOrganiserCover, getOrganiserProfileByid } from "./organiser.controller.js"
import { checkData } from "../../middleware/validate.middleware.js";
import { uploadImage } from "../../middleware/upload.middleware.js";
import { ORGANIZER_UPLOAD_DIR } from "../../config/storage.js";

const router = express.Router();

router.patch("/profile/avatar", protect, authorizeRoles("ORGANIZER", "ADMIN"), uploadImage(ORGANIZER_UPLOAD_DIR), uploadOrganiserAvatar);
router.patch( "/profile/cover", protect, authorizeRoles("ORGANIZER", "ADMIN"), uploadImage(ORGANIZER_UPLOAD_DIR), uploadOrganiserCover);
router.patch("/profile", protect, authorizeRoles("ORGANIZER", "ADMIN"), checkData, updateOrganiserProfile); //done

router.get("/profile", protect, authorizeRoles("ORGANIZER", "ADMIN"), getOrganiserProfile); //done
router.get("/profile/events", protect, authorizeRoles("ORGANIZER", "ADMIN"), getMyEvents); // done
router.get("/profile/events/upcoming", protect, authorizeRoles("ORGANIZER", "ADMIN"), getUpcomingEvents); // done
router.get("/profile/events/past", protect, authorizeRoles("ORGANIZER", "ADMIN"), getPastEvents); // done

router.get("/profile/:id", protect, authorizeRoles("PROVIDER", "ORGANIZER", "ADMIN"), getOrganiserProfileByid); // done
router.get("/profile/:id/events", protect, authorizeRoles("PROVIDER", "ORGANIZER", "ADMIN"), getMyEvents); // done
router.get("/profile/:id/events/upcoming", protect, authorizeRoles("PROVIDER", "ORGANIZER", "ADMIN"), getUpcomingEvents); // done
router.get("/profile/:id/events/past", protect, authorizeRoles("PROVIDER", "ORGANIZER", "ADMIN"), getPastEvents); // done
export default router;
