import { notifyFriends } from "../notifications/notification.service.js";
import { db } from "../../prisma/db.ts";

export const createEventService = async (data, Id) => {
    const event = db.orm.public.Event;
    const createdEvent = await event.create(
        {
            organizerId : Id,
            title : data.title,
            eventType : data.eventType,
            description : data.description,
            eventDate: Temporal.Instant.from(`${data.eventDate}T00:00:00Z`), // cuz in prisma the eventDate in DateTime
            location : data.location,
            guestCount : Number(data.guestCount),
            budget : Number(data.budget),
            images: data.images || [],
            services: data.services || []
        }
    )
    // tell the friends about the new event
    await notifyFriends(Id, "CREATED", "EVENT", createdEvent.id, `New event: ${createdEvent.title}`);
    return createdEvent;
}

export const getEventService = async () => {
    const event = db.orm.public.Event;
    const getedEvent = await event.all();
    return getedEvent;
}


export const getEventByIdService = async (eventId) => {
    const event = db.orm.public.Event;
    const getedEventById = await event.where({
        id : eventId,
    }).first();
    return getedEventById;
}


export const updatedEventService = async (userId, eventId, data) => {
    // Only these fields can be updated by the organizer
    const allowedFields = [
        "title",
        "description",
        "eventType",
        "location",
        "eventDate",
        "budget",
        "guestCount",
        "services",
        "images"
    ];
    // Reject fields that are not allowed
    const invalidFields = Object.keys(data).filter(
        field => !allowedFields.includes(field)
    );
    if (invalidFields.length > 0) {
        const error = new Error("Invalid fields in event update.");
        error.status = 400;
        throw error;
    }
    // Keep only allowed fields
    const updateData = Object.fromEntries(
        Object.entries(data).filter(
            ([field]) => allowedFields.includes(field)
        )
    );
    const event = db.orm.public.Event;
    // Verify event ownership
    const existingEvent = await event.where({
        id: eventId,
        organizerId: userId
    }).first();
    if (!existingEvent) {
        const error = new Error("Event not found.");
        error.status = 404;
        throw error;
    }
    // Convert eventDate to Temporal.Instant
    if (updateData.eventDate) {
        updateData.eventDate = Temporal.Instant.from(
            new Date(updateData.eventDate).toISOString()
        );
    }
    // Preserve existing images if no new images are uploaded
    const newImages = updateData.images || [];
    updateData.images = newImages.length > 0
        ? newImages
        : (existingEvent.images || []);
    // Update only permitted fields
    await event.where({
        id: eventId,
        organizerId: userId
    }).update(updateData);
    // Notify friends
    await notifyFriends(
        userId,
        "UPDATED",
        "EVENT",
        eventId,
        `Event updated: ${existingEvent.title}`
    );
    return "The event has been updated successfully.";
};

export const deletedEeventSErvice = async (userId, eventId) => {
    const event = db.orm.public.Event;
    //After the delete the title is gone So i had to save it
    const existing = await event.where({organizerId: userId, id: eventId}).first();
    const deletedEvent = await event.where({organizerId: userId, id : eventId}).delete();
    //tell the friends about the deleted event
    if (existing) {
        await notifyFriends(userId, "DELETED", "EVENT", eventId, `Event deleted: ${existing.title}`);
    }
    return (deletedEvent);
}

export const updateEventImageService = async (userId, eventId, index, action, imageUrl
) => {
    const event = db.orm.public.Event;
    const existingEvent = await event.where({
        id: eventId,
        organizerId: userId
    }).first();
    if (!existingEvent)
        throw new Error("Event not found");
    if (!Number.isInteger(index) || index < 0 || index >= 5)
        throw new Error("Invalid photo position");
    // Always maintain five positions.
    const images = Array.from(
        { length: 5 },
        (_, i) => existingEvent.images?.[i] || ""
    );
    if (action === "delete") {
        if (!images[index]) 
            throw new Error("There is no photo in this position");
        images[index] = "";
    }
    else if (action === "add") {
        if (!imageUrl)
            throw new Error("Please select an image");
        if (images[index])
            throw new Error("This position already contains an image");
        if (images.filter(Boolean).length >= 5)
            throw new Error("Maximum 5 photos allowed");
        images[index] = imageUrl;
    }
    else
        throw new Error("Invalid image action");
    await event.where({
        id: eventId,
        organizerId: userId
    }).update({ images });

    return await event.where({
        id: eventId,
        organizerId: userId
    }).first();
};