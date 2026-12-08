import { Router } from "express";

import {protect as auth} from "../profiles/auth.middleware.js"

import * as p from "./presence.controller.js"

const router = Router();
router.get("/online", auth, p.onlineFriends);
export default router;