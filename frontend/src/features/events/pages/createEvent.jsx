import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { postEvent, uploadEventImage } from "../services/createEventsStatus.js";
import { PatchEvent } from "../services/updateEvent.js";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const SERVICES = [
    "Catering", "Photography", "Music & DJ", "Decoration", "Videography", "Venue",
    "Beauty & Makeup", "Event planning", "Transportation", "Cake & Pastry",
    "Entertainment", "Other"
];
export function CreateEvent() {
    const navigate = useNavigate();
    const [eventinfo, setEventinfo] = useState({ services: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [picture, setPicture] = useState(null);
    const [createdEventId, setCreatedEventId] = useState(null);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
            let eventId = createdEventId;
            if (eventId) {
                await PatchEvent(eventinfo, eventId);
            } else {
                const createdEvent = await postEvent(eventinfo);
                eventId = createdEvent.id;
                setCreatedEventId(eventId);
            }
            if (picture) {
                try {
                    await uploadEventImage(eventId, picture);
                } catch (error) {
                    throw new Error(`Your event was saved, but the picture was not uploaded: ${error.message} Try again, or remove the picture.`);
                }
            }
            navigate("/organizer/me");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    function handlePicture(e) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file)
            return;
        if (!ALLOWED_TYPES.includes(file.type)) {
            setError("Only JPEG, PNG and WebP images are allowed.");
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setError("Image must not exceed 5 MB.");
            return;
        }
        setError(null);
        setPicture(file);
    }
    function removePicture() {
        setPicture(null);
    }
    function toggleService(service) {
        const services = eventinfo.services.includes(service)
            ? eventinfo.services.filter((item) => item !== service)
            : [...eventinfo.services, service];
        setEventinfo({ ...eventinfo, services });
    }
    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
                <form onSubmit={handleSubmet}
                    className="grid grid-cols-1 gap-x-5 gap-y-5 lg:grid-cols-3">

                    <div className="lg:col-span-3 mb-2">
                        <h1 className=" pl-3 font-serif text-3xl font-semibold">
                            Create Event
                        </h1>
                        <p className="mt-2 pl-4 text-sm text-muted-foreground">
                            Fill in the details to publish your event.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <label htmlFor="eventName" className="text-sm font-medium text-[#1f1b3a]">
                            Event title
                        </label>
                        <input
                            id="eventName"
                            required
                            maxLength={100}
                            value={eventinfo.title || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                title: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="type" className="text-sm font-medium text-[#1f1b3a]">
                            Type
                        </label>
                        <select
                            id="type"
                            required
                            value={eventinfo.eventType || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                eventType: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]">
                            <option value="">Choose a type</option>
                            <option value="Wedding">Wedding</option>
                            <option value="Birthday">Birthday</option>
                            <option value="Conference">Conference</option>
                            <option value="Party">Party</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <fieldset className="lg:col-span-3">
                        <legend className="mb-2 text-sm font-medium text-[#1f1b3a]">
                            Services needed (optional)
                        </legend>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {SERVICES.map((service) => (
                                <label key={service} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] p-3 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={eventinfo.services.includes(service)}
                                        onChange={() => toggleService(service)}
                                        className="shrink-0 accent-[#5D1C34]" />
                                    {service}
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="date" className="text-sm font-medium text-[#1f1b3a]">
                            Date
                        </label>
                        <input
                            id="date"
                            type="date"
                            required
                            min={new Date().toISOString().slice(0, 10)}
                            max="9999-12-31"
                            value={eventinfo.eventDate || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                eventDate: event.target.value })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="guestCount" className="text-sm font-medium text-[#1f1b3a]">
                            Guest count
                        </label>
                        <input
                            id="guestCount"
                            type="number"
                            min="1"
                            max="100000"
                            required
                            value={eventinfo.guestCount || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                guestCount: event.target.value })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="budget" className="text-sm font-medium text-[#1f1b3a]">
                            Budget (MAD)
                        </label>
                        <input
                            id="budget"
                            type="number"
                            min="0"
                            max="1000000000"
                            step="0.01"
                            required
                            value={eventinfo.budget === undefined ? "" : eventinfo.budget}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                budget: event.target.value })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <label htmlFor="location" className="text-sm font-medium text-[#1f1b3a]">
                            Location
                        </label>
                        <input
                            id="location"
                            required
                            maxLength={150}
                            value={eventinfo.location || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                location: event.target.value })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2 lg:col-span-3">
                        <label htmlFor="description" className="text-sm font-medium text-[#1f1b3a]">
                            Description
                        </label>
                        <textarea
                            id="description"
                            rows="5"
                            maxLength={2000}
                            value={eventinfo.description || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                description: event.target.value })}
                            className="resize-y rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 py-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    <div className="flex flex-col gap-2 lg:col-span-3">
                        <label className="text-sm font-medium text-[#1f1b3a]">
                            Event picture
                        </label>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                            {picture && (
                                <div className="relative h-28 overflow-hidden rounded-xl border border-[#e8e1dc]">
                                    <img src={URL.createObjectURL(picture)} alt="" className="h-full w-full object-cover" />
                                    <button
                                        type="button"
                                        aria-label="Remove picture"
                                        onClick={removePicture}
                                        className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white/90 text-[#5D1C34] shadow">
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                            {!picture && (
                                <label className="grid h-28 cursor-pointer place-items-center rounded-xl border border-dashed border-[#d9c6b6] bg-[#fdfaf7] text-sm text-muted-foreground hover:bg-[#faf6f1]">
                                    <span className="flex flex-col items-center gap-1">
                                        <ImagePlus size={20} className="text-[#5D1C34]" /> Add
                                    </span>
                                    <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handlePicture} />
                                </label> )}
                        </div>
                    </div>

                    {error && (<p className="lg:col-span-3 text-sm text-red-600"> {error} </p>)}

                    <div className="mt-3 flex justify-end gap-3 lg:col-span-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/organizer/me")}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-[#5D1C34] px-6 hover:bg-[#4a1629]">
                            {loading ? "Creating..." : "Create Event"}
                        </Button>
                    </div>
                </form>
            </main>
        </div>
    );
}