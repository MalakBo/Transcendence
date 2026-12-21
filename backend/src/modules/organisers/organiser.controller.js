import { getOrganizerByIdService, updateProfileInDB, getMyEventsInDB, getUpcomingEventsInDB, getPastEventsInDB, updateAvatarInDB, updateCoverInDB } from "./organizer.service.js"
import { discardUpload } from "../../middleware/upload.middleware.js";

export const uploadOrganiserAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please select an image." });
        }
        const avatarUrl = `/uploads/organizers/${req.file.filename}`;
        const updatedUser = await updateAvatarInDB(req.user.id, avatarUrl);

        res.status(200).json({
            message: "Avatar updated successfully.",
            avatarUrl: updatedUser.avatarUrl
        });
    } catch (error) {
        console.error("Avatar upload error:", error);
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
        return res.status(200).json({
            message: "Cover image updated successfully.",
            coverImageUrl: updatedUser.coverImageUrl
        });
    } catch (error) {
        console.error("Cover upload error:", error);
        return res.status(500).json({
            message: "Failed to upload cover image."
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
                // email: user.email,
                // phone: user.phone,
                avatarUrl: user.avatarUrl,
                location: user.location,
                description: user.description,
                coverImageUrl: user.coverImageUrl
            };
            return res.status(200).json(profile);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Internal server error" });
        }
}
export const getOrganiserProfile = async (req, res) => {
    try {
        if (!req.user)
            return res.status(401).json({ message: "Unauthorized" });
        const profile = {
            name: req.user.name,
            // email: req.user.email,
            // phone: req.user.phone,
            avatarUrl: req.user.avatarUrl,
            location: req.user.location,
            description: req.user.description,
            coverImageUrl: req.user.coverImageUrl
        };
        return res.status(200).json(profile);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
export const updateOrganiserProfile = async (req, res) => {
    try
    {
        const updatedProfile = await updateProfileInDB(req.user.id, req.body);
        const safeUpdatefProfile = {
            name : updatedProfile.name,
            // i did delete the phone so it should deleted in database
            // avatarUrl : updatedProfile.avatarUrl,
            location : updatedProfile.location,
            description : updatedProfile.description
            // coverImageUrl : updatedProfile.coverImageUrl
        };
        res.status(200).json(safeUpdatefProfile);
    }
    catch (error)
    {
        res.status(400).json("bad Request");
    }
}

export const getMyEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const myEvents = await getMyEventsInDB(organizerId);
        return res.status(200).json(myEvents);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUpcomingEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const upcomingEvents = await getUpcomingEventsInDB(organizerId);
        return res.status(200).json(upcomingEvents);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

export const getPastEvents = async (req, res) => {
    try {
        const organizerId = req.params.id || req.user.id;
        const pastEvents = await getPastEventsInDB(organizerId);
        return res.status(200).json(pastEvents);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};