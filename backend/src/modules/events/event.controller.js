import { createEventService, getEventService, getEventByIdService, updatedEventService, deletedEeventSErvice, updateEventImageService } from "./event.service.js"
import { discardUpload } from "../../middleware/upload.middleware.js";

export const createEvent = async (req, res) => {
    try
    {
        const images = [];
        const createdEvent = await createEventService(
            { ...req.body, images},
            req.user.id
        );
        res.status(201).json(createdEvent);
    }
    catch (error) {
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
        const data = { ...req.body };
        delete data.images;
        const updatedEvent = await updatedEventService(
            req.user.id,
            req.params.id,
            { ...data}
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
        const imageUrl = req.file ? `/uploads/events/${req.file.filename}` : null;
        const updatedEvent = await updateEventImageService(
            req.user.id,
            req.params.id,
            imageUrl
        );
        return res.status(200).json(updatedEvent);
    } catch (error) {
        await discardUpload(req.file);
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
    catch(error) {
        const status = error.status || 500;
        return res.status(status).json({
            message: error.status ? error.message : "Failed to delete event."
        });
    }
}


