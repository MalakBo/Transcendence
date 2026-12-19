
// The service communicates with the database, while the controller communicates with the client through HTTP responses.
import { unlink } from "node:fs/promises";
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getEditableUser,
    updateUserAvatar
} from "./admin.service.js";

const handleError = (res, error, fallbackMessage) => {
    console.error(fallbackMessage, error);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : fallbackMessage
    });
};

export const getUsers = async (req, res) => {
    try {
        const users = await getAllUsers();

        return res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to retrieve users"
        );
    }
};

export const getUser = async (req, res) => {
    try {
        const user = await getUserById(req.params.id);

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to retrieve user"
        );
    }
};

export const addUser = async (req, res) => {
    try {
        const user = await createUser(req.body ?? {});

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            user
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to create user"
        );
    }
};

export const editUser = async (req, res) => {
    try {
        const user = await updateUser(
            req.params.id,
            req.body ?? {}
        );

        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            user
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to update user"
        );
    }
};

export const removeUser = async (req, res) => {
    try {
        await deleteUser(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to delete user"
        );
    }
};

export const checkAvatarTarget = async (req, res, next) => {
    try {
        req.avatarUser = await getEditableUser(req.params.id);
        next();
    } catch (error) {
        return handleError(
            res,
            error,
            "Failed to verify user"
        );
    }
};

export const uploadUserAvatar = async (req, res) => {
    let databaseUpdated = false;

    try {
        if (!req.file?.filename) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        const avatarUrl =
            `/uploads/organizers/${req.file.filename}`;

        const user = await updateUserAvatar(
            req.avatarUser.id,
            req.avatarUser.avatarUrl ?? null,
            avatarUrl
        );

        databaseUpdated = true;

        return res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            user
        });

    } catch (error) {
        if (req.file?.path && !databaseUpdated) {
            await unlink(req.file.path).catch(cleanupError => {
                console.error(
                    "Image cleanup failed:",
                    cleanupError
                );
            });
        }

        return handleError(
            res,
            error,
            "Failed to upload profile picture"
        );
    }
};