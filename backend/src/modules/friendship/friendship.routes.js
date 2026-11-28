import express from "express";
import { protect, authorizeRoles } from "../auth/auth.middleware.js";
import {
    sendRequest,
    listPendingRequest,
    acceptRequest,
    removeFriend,
} from "./friendship.controller.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), sendRequest);
router.get("/pending", protect, authorizeRoles("ORGANIZER", "PROVIDER"), listPendingRequest);
router.patch("/:id/accept", protect, authorizeRoles("ORGANIZER", "PROVIDER"), acceptRequest);
router.delete("/:id", protect, authorizeRoles("ORGANIZER", "PROVIDER"), removeFriend);

export default router;