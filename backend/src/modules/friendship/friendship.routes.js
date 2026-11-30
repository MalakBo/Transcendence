import express from "express";
import { protect, authorizeRoles } from "../profiles/auth.middleware.js";
import {
    sendRequest,
    listReceivedRequests,
    acceptRequest,
    listFriends,
    removeFriend,
} from "./friendship.controller.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), sendRequest);
router.get("/pending", protect, authorizeRoles("ORGANIZER", "PROVIDER"), listReceivedRequests);
router.get("/list", protect, authorizeRoles("ORGANIZER", "PROVIDER"), listFriends);
router.patch("/:id/accept", protect, authorizeRoles("ORGANIZER", "PROVIDER"), acceptRequest);
router.delete("/:id", protect, authorizeRoles("ORGANIZER", "PROVIDER"), removeFriend);

export default router;