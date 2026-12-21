import express from "express";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import {
    sendRequest,
    listReceivedRequests,
    acceptRequest,
    declineRequest,
    listFriends,
    removeFriend,
    getRelationship
} from "./friendship.controller.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("ORGANIZER", "PROVIDER"), sendRequest);
router.get("/pending", protect, authorizeRoles("ORGANIZER", "PROVIDER"), listReceivedRequests);
router.get("/list", protect, authorizeRoles("ORGANIZER", "PROVIDER"), listFriends);

router.put("/:id/accept", protect, authorizeRoles("ORGANIZER", "PROVIDER"), acceptRequest);
router.delete("/:id/decline", protect, authorizeRoles("ORGANIZER", "PROVIDER"), declineRequest);

router.delete("/:userId", protect, authorizeRoles("ORGANIZER", "PROVIDER"), removeFriend);
router.get("/with/:userId", protect, authorizeRoles("ORGANIZER", "PROVIDER"), getRelationship);

export default router;