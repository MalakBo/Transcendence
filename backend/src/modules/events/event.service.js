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
            guestCount : data.guestCount,
            budget : data.budget,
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

export const getEventByIdService = async (userId, eventId) => {
    const event = db.orm.public.Event;
    const getedEventById = await event.where({
        id : eventId,
        organizerId : userId
    }).first();
    return getedEventById;
}

export const updatedEventService = async (userId, eventId, data) => {
    const forbidenfield = [
        "organizerId",
        "id"
    ];
    for (const feild of forbidenfield) {
        if (Object.hasOwn(data, feild))
            throw Error("bad request");
    }
    const event = db.orm.public.Event;
    const existingEvent = await event.where({
        id: eventId,
        organizerId: userId
    }).first();
    
    if (!existingEvent)
        throw Error("Event not found");
    // Convert eventDate to Temporal.Instant
    if (data.eventDate) {
        data.eventDate = Temporal.Instant.from(
            new Date(data.eventDate).toISOString()
        );}
    const newImages = data.images || [];
    const updatedData = {
        ...data,
        images: [...(existingEvent.images || []), ...newImages]
    };
    await event.where({id: eventId, organizerId: userId}).update(updatedData);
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