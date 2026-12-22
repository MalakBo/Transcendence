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
const allowedEventTypes = ["Wedding", "Birthday", "Conference", "Party", "Other"];

const MAX_NAME = 100;
const MAX_LOCATION = 150;
const MAX_DESCRIPTION = 2000;
const MAX_BUDGET = 1000000000;
const MAX_GUESTS = 100000;

function checkText(value, label, max) {
    if (typeof value !== "string" || !value.trim())
        throw new Error(`${label} is required.`);
    if (value.length > max)
        throw new Error(`${label} must be at most ${max} characters.`);
    if (value.includes("\0"))
        throw new Error(`${label} contains invalid characters.`);
}

function checkOptionalText(value, label, max) {
    if (value === undefined || value === null || value === "")
        return;
    if (typeof value !== "string")
        throw new Error(`${label} must be text.`);
    checkText(value, label, max);
}

function toNumber(value) {
    if (typeof value === "number")
        return value;
    if (typeof value === "string" && value.trim())
        return Number(value);
    return NaN;
}

function parseBudget(value) {
    const budget = toNumber(value);
    if (!Number.isFinite(budget) || budget < 0 || budget > MAX_BUDGET)
        throw new Error(`Budget must be a number between 0 and ${MAX_BUDGET}.`);
    return budget;
}

function parseGuestCount(value) {
    const guestCount = toNumber(value);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > MAX_GUESTS)
        throw new Error(`Guest count must be a whole number between 1 and ${MAX_GUESTS}.`);
    return guestCount;
}

function checkEventDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
        throw new Error("Event date must use the format YYYY-MM-DD.");
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value)
        throw new Error("Event date is not a valid date.");
    if (value < new Date().toISOString().slice(0, 10))
        throw new Error("Event date cannot be in the past.");
}

function checkEventType(value) {
    if (!allowedEventTypes.includes(value))
        throw new Error("Invalid event type.");
}

function checkServices(value) {
    if (!Array.isArray(value) || value.length > allowedServices.length ||
        !value.every(service => allowedServices.includes(service)))
        throw new Error("Invalid event services.");
}

export default function checkEvent(req, res, next) {
    try {
        const body = req.body ?? {};
        checkText(body.title, "Title", MAX_NAME);
        checkEventType(body.eventType);
        checkText(body.location, "Location", MAX_LOCATION);
        checkOptionalText(body.description, "Description", MAX_DESCRIPTION);
        checkEventDate(body.eventDate);
        checkServices(body.services);
        body.budget = parseBudget(body.budget);
        body.guestCount = parseGuestCount(body.guestCount);
        next();
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

export function checkUpdateEvent(req, res, next) {
    try {
        const body = req.body ?? {};
        if (body.title !== undefined)
            checkText(body.title, "Title", MAX_NAME);
        if (body.eventType !== undefined)
            checkEventType(body.eventType);
        if (body.location !== undefined)
            checkText(body.location, "Location", MAX_LOCATION);
        checkOptionalText(body.description, "Description", MAX_DESCRIPTION);
        if (body.eventDate !== undefined)
            checkEventDate(body.eventDate);
        if (body.services !== undefined)
            checkServices(body.services);
        if (body.budget !== undefined)
            body.budget = parseBudget(body.budget);
        if (body.guestCount !== undefined)
            body.guestCount = parseGuestCount(body.guestCount);
        next();
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

export function checkData(req, res, next) {
    try {
        const body = req.body ?? {};
        if (body.name !== undefined)
            checkText(body.name, "Name", MAX_NAME);
        if (body.location !== undefined)
            checkText(body.location, "Location", MAX_LOCATION);
        if (body.description !== undefined)
            checkText(body.description, "Description", MAX_DESCRIPTION);
        next();
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}