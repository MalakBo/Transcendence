import { createEventService, getEventService, getEventByIdService, updatedEventService, deletedEeventSErvice, updateEventImageService } from "./event.service.js"

export const createEvent = async (req, res) => {
    try
    {
        const images = (req.files || []).map(
            file => `/uploads/events/${file.filename}`);
        const services = req.body.services
        ? JSON.parse(req.body.services) : [];
        const createdEvent = await createEventService({ ...req.body, images, services}, req.user.id);
        res.status(201).json(createdEvent);
    }
    catch (error) {
        console.error("Create event failed:", error);
        return res.status(500).json({
            message: "Failed to create event. Please try again later."
        });
    }
}
export const getEvent = async (req, res) => {
    try
    {
        const getedEvent = await getEventService();
        res.status(200).json(getedEvent);
    }
    catch (error)
    {
        res.status(404).json({
            message : error.message
        });
    }
}

export const getEventById = async (req, res) => {
    try
    {
        const getedEventById = await getEventByIdService(req.params.id);
        if (!getedEventById) throw new Error("Not found");
        res.status(200).json(getedEventById);
    }
    catch (error)
    {
        res.status(404).json({
            message : error.message
        });
    }
}


export const updateEvent = async (req, res) => {
    try {
        const images = (req.files || []).map(
            file => `/uploads/events/${file.filename}`
        );
        const data = { ...req.body };
        // Convert services back to an array
        if (data.services !== undefined)
            data.services = JSON.parse(data.services);
        // Convert numeric fields
        if (data.budget !== undefined && data.budget !== "")
            data.budget = Number(data.budget);
        if (data.guestCount !== undefined && data.guestCount !== "")
            data.guestCount = Number(data.guestCount);
        const updatedEvent = await updatedEventService(
            req.user.id,
            req.params.id,
            { ...data, images }
        );
        return res.status(200).json(updatedEvent);
    } catch (error) {
        const status = error.status || 500;
        return res.status(status).json({
            message: error.status ? error.message : "Failed to update event."
        });
    }
};

export const updateEventImage = async (req, res) => {
    try {
        const index = Number(req.body.index);
        const { action } = req.body;
        if (!Number.isInteger(index) || index < 0 || index >= 5) {
            return res.status(400).json({
                message: "Invalid photo position"
            });
        }
        if (!["add", "delete"].includes(action)) {
            return res.status(400).json({
                message: "Invalid image action"
            });
        }
        if (action === "add" && !req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }
        if (action === "delete" && req.file) {
            return res.status(400).json({
                message: "Unexpected image upload"
            });
        }
        const imageUrl = action === "add"
            ? `/uploads/events/${req.file.filename}`
            : null;
        const updatedEvent = await updateEventImageService(
            req.user.id,
            req.params.id,
            index,
            action,
            imageUrl
        );
        return res.status(200).json(updatedEvent);
    } catch (error) {
        console.error("Update event image error:", error);
        return res.status(
            error.message === "Event not found" ? 404 : 400
        ).json({
            message: error.message
        });
    }
};

export const deleteEvent = async (req, res) => {
    try
    {
        const deletedEvent = await deletedEeventSErvice(req.user.id, req.params.id);
        res.status(204).json(deletedEvent);
    }
    catch(error)
    {
        res.status(404).json({
            message : error.message
        });
    }
}