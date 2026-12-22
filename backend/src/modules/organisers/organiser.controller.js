
import { getOrganizerByIdService, updateProfileInDB, getMyEventsInDB, getUpcomingEventsInDB, getPastEventsInDB, updateAvatarInDB, updateCoverInDB, deleteAvatarInDB, deleteCoverInDB } from "./organizer.service.js";
import { discardUpload } from "../../middleware/upload.middleware.js";
import { ORGANIZER_UPLOAD_DIR } from "../../config/storage.js";
import path from "node:path";

const deleteOrganizerImageFile = async (imageUrl) => {
    if (!imageUrl?.startsWith("/uploads/organizers/"))
        return;
    const imagePath = path.join(
        ORGANIZER_UPLOAD_DIR,
        path.basename(imageUrl)
    );
    await discardUpload({ path: imagePath });
};

export const uploadOrganiserAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please select an image." });
        }
        const avatarUrl = `/uploads/organizers/${req.file.filename}`;
        const updatedUser = await updateAvatarInDB(req.user.id, avatarUrl);
        await deleteOrganizerImageFile(req.user.avatarUrl);
        res.status(200).json({
            message: "Avatar updated successfully.",
            avatarUrl: updatedUser.avatarUrl
        });
    } catch (error) {
        await discardUpload(req.file);
        res.status(500).json({ message: "Failed to upload avatar." });
    }
};

export const uploadOrganiserCover = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image."
            });
        }
        const coverImageUrl = `/uploads/organizers/${req.file.filename}`;
        const updatedUser = await updateCoverInDB(
            req.user.id,
            coverImageUrl
        );
        await deleteOrganizerImageFile(req.user.coverImageUrl);
        return res.status(200).json({
            message: "Cover image updated successfully.",
            coverImageUrl: updatedUser.coverImageUrl
        });
    } catch (error) {
        await discardUpload(req.file);
        return res.status(500).json({
            message: "Failed to upload cover image."
        });
    }
};

export const deleteOrganiserAvatar = async (req, res) => {
    try {
        const avatarUrl = await deleteAvatarInDB(req.user.id);

        await deleteOrganizerImageFile(avatarUrl);

        return res.status(200).json({
            message: "Avatar deleted successfully.",
            avatarUrl: null
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete avatar."
        });
    }
};

export const deleteOrganiserCover = async (req, res) => {
    try {
        const coverImageUrl = await deleteCoverInDB(req.user.id);

        await deleteOrganizerImageFile(coverImageUrl);

        return res.status(200).json({
            message: "Cover image deleted successfully.",
            coverImageUrl: null
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete cover image."
        });
    }
};

export const getOrganiserProfileByid = async (req, res) => {
        try {
            const user = await getOrganizerByIdService(req.params.id);
            if (!user) {
                return res.status(404).json({ message: "Organizer not found" });
            }
            const profile = {
                name: user.name,
                avatarUrl: user.avatarUrl,
                location: user.location,
                description: user.description,
                coverImageUrl: user.coverImageUrl
            };
            return res.status(200).json(profile);
        } catch (error) {
            return res.status(500).json({ message: "Internal server error" });
        }
}
export const getOrganiserProfile = async (req, res) => {
    try {
        if (!req.user)
            return res.status(401).json({ message: "Unauthorized" });
        const profile = {
            name: req.user.name,
            avatarUrl: req.user.avatarUrl,
            location: req.user.location,
            description: req.user.description,
            coverImageUrl: req.user.coverImageUrl
        };
        return res.status(200).json(profile);
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
}
export const updateOrganiserProfile = async (req, res) => {
    try
    {
        const updatedProfile = await updateProfileInDB(req.user.id, req.body);
        const safeUpdatefProfile = {
            name : updatedProfile.name,
            location : updatedProfile.location,
            description : updatedProfile.description
        };
        res.status(200).json(safeUpdatefProfile);
    } catch (error)
    {
        res.status(400).json("bad Request");
    }
}

export const getMyEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const myEvents = await getMyEventsInDB(organizerId);
        return res.status(200).json(myEvents);
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUpcomingEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const upcomingEvents = await getUpcomingEventsInDB(organizerId);
        return res.status(200).json(upcomingEvents);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const getPastEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const pastEvents = await getPastEventsInDB(organizerId);
        return res.status(200).json(pastEvents);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
