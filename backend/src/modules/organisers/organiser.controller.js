import { describe } from "node:test";
import { updateProfileInDB, getMyEventsInDB, getUpcomingEventsInDB, getPastEventsInDB, updateAvatarInDB } from "./organizer.service.js"

export const uploadOrganiserAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please select an image." });
        }
        const avatarUrl = `/uploads/avatars/${req.file.filename}`;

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

export const getOrganiserProfile = (req, res) => {
    try
    {
        const profile = {
            name : req.user.name,
            email : req.user.email,
            phone : req.user.phone,
            avatarUrl : req.user.avatarUrl,
            location : req.user.location,
            description : req.user.description,
            coverImageUrl : req.user.coverImageUrl
        };
        res.status(200).json(profile);
    }
    catch (error)
    { 
        res.status(500).json("Internal server error");
    }
}

export const updateOrganiserProfile = async (req, res) => {
    try
    {
        const updatedProfile = await updateProfileInDB(req.user.id, req.body);
        const safeUpdatefProfile = {
            name : updatedProfile.name,
            email : updatedProfile.email,
            phone : updatedProfile.phone,
            avatarUrl : updatedProfile.avatarUrl,
            location : updatedProfile.location,
            description : updatedProfile.description,
            coverImageUrl : updatedProfile.coverImageUrl
        };
        res.status(200).json(safeUpdatefProfile);
    }
    catch (error)
    {
        res.status(400).json("bad Request");
    }
}

export const getMyEvents = async (req, res) => {
    try
    {
        const myEvents = await getMyEventsInDB(req.user.id);
        res.status(200).json(myEvents);
    }
    catch(error)
    {
        res.status(404).json("bad Request");
    }
}

export const getUpcomingEvents = async (req, res) => {
    try
    {
        const upcomingevents = await getUpcomingEventsInDB(req.user.id);
        if (!upcomingevents)
            return res.status(404).json("bad Request!!");
        res.status(200).json(upcomingevents);
    }
    catch(error)
    {
        console.error("Upcoming events error:", error);
        res.status(500).json({ message: error.message });
    }
}

export const getPastEvents = async (req, res) => {
    try
    {
        const pastevents = await getPastEventsInDB(req.user.id);
        if (!pastevents)
            return res.status(404).json("bad Request!!");
        res.status(200).json(pastevents);
    }
    catch(error)
    {
        res.status(404).json("bad Request");
    }
}