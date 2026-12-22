import { notifyFriends } from "../notifications/notification.service.js";
import { db } from "../../prisma/db.ts";
import path from "node:path";
import { discardUpload } from "../../middleware/upload.middleware.js";
import { EVENT_UPLOAD_DIR } from "../../config/storage.js";

const deleteEventImageFiles = async (images) => {
    for (const imageUrl of images || []) {
        if (imageUrl?.startsWith("/uploads/events/"))
            await discardUpload({ path: path.join(EVENT_UPLOAD_DIR, path.basename(imageUrl)) });
    }
};

export const createEventService = async (data, Id) => {
    const event = db.orm.public.Event;
    const createdEvent = await event.create(
        {
            organizerId : Id,
            title : data.title,
            eventType : data.eventType,
            description : data.description,
            eventDate: Temporal.Instant.from(`${data.eventDate}T00:00:00Z`),
            location : data.location,
            guestCount : Number(data.guestCount),
            budget : Number(data.budget),
            images: data.images || [],
            services: data.services || []
        }
    )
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
    const allowedFields = [
        "title", "description", "eventType", "location",
        "eventDate", "budget", "guestCount", "services", "images"
    ];
    for (const field of Object.keys(data)) {
        if (!allowedFields.includes(field)) {
            const error = new Error("Invalid fields in event update.");
            error.status = 400;
            throw error;
        }
    }
    const event = db.orm.public.Event;
    const existingEvent = await event.where({
        id: eventId,
        organizerId: userId
    }).first();
    if (!existingEvent) {
        const error = new Error("Event not found.");
        error.status = 404;
        throw error;
    }
    if (data.eventDate) {
        data.eventDate = Temporal.Instant.from(
            new Date(data.eventDate).toISOString()
        );
    }
    data.images = data.images?.length > 0
        ? data.images
        : (existingEvent.images || []);
    await event.where({
        id: eventId,
        organizerId: userId
    }).update(data);
    await notifyFriends(
        userId,
        "UPDATED",
        "EVENT",
        eventId,
        `Event updated: ${existingEvent.title}`
    );
    return "The event has been updated successfully.";
}

export const deletedEeventSErvice = async (userId, eventId) => {
    const event = db.orm.public.Event;
    const existing = await event.where({ organizerId: userId, id: eventId }).first();
    if (!existing) {
        const error = new Error("Event not found.");
        error.status = 404;
        throw error;
    }
    const existingBooking = await db.orm.public.Booking
        .where({ eventId }) .select("id") .first();
    if (existingBooking) {
        const error = new Error("This event cannot be deleted because it has booking history.");
        error.status = 409;
        throw error;
    }
    const deletedEvent = await event.where({ organizerId: userId, id: eventId }).delete();
    await deleteEventImageFiles(existing.images);
    await notifyFriends(userId, "DELETED", "EVENT", eventId, `Event deleted: ${existing.title}`);
    return deletedEvent;
}

export const updateEventImageService = async (userId, eventId, imageUrl) => {
    const event = db.orm.public.Event;
    const existingEvent = await event.where({
        id: eventId,
        organizerId: userId
    }).first();
    if (!existingEvent)
        throw new Error("Event not found");
    if (!imageUrl)
        throw new Error("Please select an image");
    await event.where({
        id: eventId,
        organizerId: userId
    }).update({
        images: [imageUrl]
    });
    await deleteEventImageFiles(existingEvent.images);
}