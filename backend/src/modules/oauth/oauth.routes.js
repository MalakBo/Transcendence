import express from "express";
// import "./google.config";
import {
    saveRole,
    redirectToGoogle,
    checkGoogleLogin,
    finishGoogleLogin
} from "./oauth.controller";

const router = express.Router();

router.get("/google", saveRole, redirectToGoogle);
router.get("/google/callback", checkGoogleLogin, finishGoogleLogin);

export default router;