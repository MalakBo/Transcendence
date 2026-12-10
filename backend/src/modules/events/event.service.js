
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
    return createdEvent;
}

export const getEventService = async () => {
    const event = db.orm.public.Event;
    const getedEvent = await event.all();
    return getedEvent;
}

export const getEventByIdService = async (userId, eventId, role) => {
    const event = db.orm.public.Event;
    if(role == "PROVIDER")
    {
        return await event.where({
            id: eventId
        }).first();
    }
    if(role == "ORGANIZER")
    {
        return await event.where({
            id: eventId,
            organizerId: userId
        }).first();
    }
    return null;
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
    return "The event has been updated successfully.";
};

export const deletedEeventSErvice = async (userId, eventId) => {
    const event = db.orm.public.Event;
    const deletedEvent = await event.where({organizerId: userId, id : eventId}).delete();
    return (deletedEvent);
}