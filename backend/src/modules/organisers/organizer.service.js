import { db } from "../../prisma/db.ts";

export const updateAvatarInDB = async (organiserId, avatarUrl) => {
    const user = db.orm.public.User;
    const updatedUser = await user.where({ id: organiserId }).update({ avatarUrl });
    return updatedUser;
}

export const updateCoverInDB = async (organiserId, coverImageUrl) => {
    const user = db.orm.public.User;
    const updatedUser = await user.where({ id: organiserId }) .update({ coverImageUrl });
    return updatedUser;
}

export const getOrganizerByIdService = async (organiserId) => {
    const user = await db.orm.public.User
        .where({ id: organiserId, role: "ORGANIZER" })
        .first();
    return user;
}

export const updateProfileInDB = async (organiserId, data) => {
    const user = db.orm.public.User;
    const allowedFeilds = [
        "name",
        // "avatarUrl",
        "description",
        "location"
        // "coverImageUrl" cuz someone can bypass your dedicated image-upload endpoint and send an arbitrary URL directly
    ];
    for (const feild of Object.keys(data)){
        if (!allowedFeilds.includes(feild))
            throw new Error("Modification of" + feild + "is forbidden");
    }
    const updatedProfile = await user.where({id : organiserId}).update(data);
    return updatedProfile;
}

export const getMyEventsInDB = async (userId) => {
    const user = db.orm.public.Event;
    const myEvents = await user.where({organizerId : userId}).all();
    return myEvents;
}

export const getUpcomingEventsInDB = async (userId) => {
    const user = db.orm.public.Event;
    const allEvents = await user.where({ organizerId: userId }).all();
    const now = Temporal.Now.instant(); // date datatype!!!
    const upcomingEvents = allEvents.filter((event) => Temporal.Instant.compare(event.eventDate, now) >= 0); // also here
    return upcomingEvents;
}

export const getPastEventsInDB = async (userId) => {
    const user = db.orm.public.Event;
    const allEvents = await user.where({ organizerId: userId }).all();
    const now = Temporal.Now.instant();
    const pastEvents = allEvents.filter((event) =>
        Temporal.Instant.compare(event.eventDate, now) < 0
    );
    return pastEvents;
}