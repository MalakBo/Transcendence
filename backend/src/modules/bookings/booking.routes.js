import express from "express";

import { getBookings,
         createBooking,
         updateBookingStatus,
         getBookingAvailableServices
 } from "./booking.controller.js";

import {
    protect,
    authorizeRoles
} from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get(
    "/",
    protect,
    authorizeRoles("ORGANIZER", "PROVIDER"),
    getBookings
);

router.post(
    "/",
    protect,
    authorizeRoles("ORGANIZER","PROVIDER"),
    createBooking
);

router.patch(
    "/:id/status",
    protect,
    authorizeRoles("ORGANIZER", "PROVIDER"),
    updateBookingStatus
);

router.get(
    "/available-services",
    protect,
    authorizeRoles("PROVIDER"),
    getBookingAvailableServices
);

export default router;

