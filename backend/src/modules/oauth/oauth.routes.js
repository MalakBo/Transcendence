import express from "express";
// import "./google.config";
import {
    redirectToGoogle,
    checkGoogleLogin,
    finishGoogleLogin
} from "./oauth.controller";

const router = express.Router();

router.get("/google", redirectToGoogle);
router.get("/google/callback", checkGoogleLogin, finishGoogleLogin);

export default router;