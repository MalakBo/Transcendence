function isNonemptyString(value) {
    return (typeof value === "string" && value.trim().length > 0);
}
const allowedServices = [
    "Photography",
    "Videography",
    "Catering",
    "Decoration",
    "Music & DJ",
    "Venue",
    "Beauty & Makeup",
    "Event planning",
    "Transportation",
    "Cake & Pastry",
    "Entertainment",
    "Other"
];

export default function checkEvent(req, res, next) {
    try
    {
        const { eventDate } = req.body;
        const date = new Date(eventDate).getTime();
        if (typeof eventDate !== "string" || !eventDate.trim() ||
            Number.isNaN(date) || date < Date.now())
            throw new Error("Event date must be in the future.");
        if (!isNonemptyString(req.body.title) || !isNonemptyString(req.body.eventType) || !isNonemptyString(req.body.location))
            throw new Error("invalide title.");
        if (req.body.budget === undefined || req.body.budget === null || req.body.budget === "")
            throw new Error("Budget is required.");
        if (req.body.budget < 0)
            throw new Error("the budget must be positif.");
        if (req.body.guestCount <= 0)
            throw new Error("the number of guest must be more than 0.");
        const services = req.body.services
            ? JSON.parse(req.body.services)
            : [];
        if (!Array.isArray(services) ||
            !services.every(service => allowedServices.includes(service))) {
            throw new Error("Invalid event services.");
        }
        next();
    }
    catch(error)
    {
        return res.status(400).json({
            message : error.message
        });
    }
}

// validate data before update the a profile data

// function isValideNumder(value) {
//     if (value.length !== 10 || !(value.startsWith("06") || value.startsWith("07")))
//         return false;
//     for (let i = 0; i < value.length; i++)
//     {
//         if (value[i] < '0' || value[i] > '9')
//                 return false;
//     }
//     return true
// }

function isValidAvatarUrl(value) {
    if (!isNonemptyString(value)) return false;
    try {
        const url = new URL(value);
        return url.protocol === "https:";
    } catch {
        return false;
    }
}

export function checkData(req, res, next) {
    try
    {
        if (req.body.name !== undefined) {
            if (!isNonemptyString(req.body.name))
                throw new Error("invalide name");
        }
        if (req.body.location !== undefined) {
            if (!isNonemptyString(req.body.location))
                throw new Error("Invalid location");
        }

        if (req.body.description !== undefined) {
            if (!isNonemptyString(req.body.description))
                throw new Error("Invalid description");
        }
        // if (req.body.phone !== undefined) {
        //     if (!isNonemptyString(req.body.phone) || !isValideNumder(req.body.phone))
        //         throw new Error("the number phone must be 06X XXX XXXX");
        // }
        if (req.body.avatarUrl !== undefined) {
            if (!isNonemptyString(req.body.avatarUrl) || !isValidAvatarUrl(req.body.avatarUrl))
                    throw new Error("invalide avatar");
        }
        next();
    }
    catch (error)
    {
        return res.status(400).json({
            message : error.message
        });
    }

}

export function checkUpdateEvent(req, res, next) {
    try {
        const { title, eventType, location, eventDate, budget, guestCount } = req.body;
        if (title !== undefined && !isNonemptyString(title))
            throw new Error("Invalid title.");
        if (eventType !== undefined && !isNonemptyString(eventType))
            throw new Error("Invalid event type.");
        if (location !== undefined && !isNonemptyString(location))
            throw new Error("Invalid location.");
        if (eventDate !== undefined) {
            const date = new Date(eventDate).getTime();
            if (typeof eventDate !== "string" || !eventDate.trim() || Number.isNaN(date) || date <= new Date().setHours(0, 0, 0, 0))
                throw new Error("Event date must be in the future.");
        }
        if (budget !== undefined && (budget === "" || !Number.isFinite(Number(budget)) || Number(budget) < 0))
            throw new Error("The budget must be positive.");
        if (guestCount !== undefined && (!Number.isInteger(Number(guestCount)) || Number(guestCount) <= 0))
            throw new Error("The number of guests must be more than 0.");
        if (req.body.services !== undefined) {
            const services = JSON.parse(req.body.services);
        if (!Array.isArray(services) ||
            !services.every(service => allowedServices.includes(service))) {
            throw new Error("Invalid event services.");
        }
        }
        next();
    }
    catch(error) {
        return res.status(400).json({
            message: error.message
        });
    }
}