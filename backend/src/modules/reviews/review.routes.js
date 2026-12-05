
import { Router } from "express";
import { protect } from "../profiles/auth.middleware.js";
import { getReviews } from "./review.controller.js";

const router = Router();

router.get("/providers/:providerId",protect,getReviews);

export default router;
