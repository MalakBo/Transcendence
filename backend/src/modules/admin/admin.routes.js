import express from "express";

import {
    protect,
    authorizeRoles
} from "../../middleware/auth.middleware.js";

import uploadAvatar from "../../middleware/uploadAvatar.js";

import {
    getUsers,
    getUser,
    addUser,
    editUser,
    removeUser,
    checkAvatarTarget,
    uploadUserAvatar
} from "./admin.controller.js";

const router = express.Router();

router.use(protect, authorizeRoles("ADMIN"));

router.get("/users", getUsers);

router.get("/users/:id", getUser);

router.post("/users", addUser);

router.patch("/users/:id", editUser);
router.patch(
    "/users/:id/avatar",
    checkAvatarTarget,
    uploadAvatar.single("file"),
    uploadUserAvatar
);
router.delete("/users/:id", removeUser);

export default router;