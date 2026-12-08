
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { postEvent } from "../services/createEventsStatus.js";
import { useState } from "react";

export function CreateEvent() {
    const navigate = useNavigate();
    const [eventinfo, setEventinfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await postEvent(eventinfo);
            navigate("/organizer/me");
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }
    return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">

                {/* Card with the form */}
                <form onSubmit={handleSubmet}
                    className="grid grid-cols-1 gap-x-5 gap-y-5 rounded-2xl bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-3">
                        {/* Page title (above the card) */}
                        {/* Page title */}
                    <div className="lg:col-span-3 mb-2">
                        <h1 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-3xl font-semibold">
                            Create Event
                        </h1>
                        <p className="mt-2 pl-4 text-sm text-muted-foreground">
                            Fill in the details to publish your event.
                        </p>
                    </div>
                        {/* Event title */}
                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <label htmlFor="eventName" className="text-sm font-medium text-[#1f1b3a]">
                            Event title
                        </label>
                        <input
                            id="eventName"
                            required
                            value={eventinfo.title || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                title: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Type */}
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

                    {/* Services */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="services" className="text-sm font-medium text-[#1f1b3a]">
                            Services
                        </label>
                        <select
                            id="services"
                            value={eventinfo.services?.[0] || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                services: [event.target.value]
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]">
                            <option value="">Choose a service</option>
                            <option value="Catering">Catering</option>
                            <option value="Photography">Photography</option>
                            <option value="Music / DJ">Music / DJ</option>
                            <option value="Decoration">Decoration</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* Date */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="date" className="text-sm font-medium text-[#1f1b3a]">
                            Date
                        </label>
                        <input
                            id="date"
                            type="date"
                            required
                            value={eventinfo.eventDate || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                eventDate: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Guest count */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="guestCount" className="text-sm font-medium text-[#1f1b3a]">
                            Guest count
                        </label>
                        <input
                            id="guestCount"
                            type="number"
                            min="1"
                            required
                            value={eventinfo.guestCount || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                guestCount: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Budget */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="budget" className="text-sm font-medium text-[#1f1b3a]">
                            Budget (MAD)
                        </label>
                        <input
                            id="budget"
                            type="number"
                            min="0"
                            value={eventinfo.budget || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                budget: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Location */}
                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <label htmlFor="location" className="text-sm font-medium text-[#1f1b3a]">
                            Location
                        </label>
                        <input
                            id="location"
                            required
                            value={eventinfo.location || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                location: event.target.value
                            })}
                            className="h-11 rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-2 lg:col-span-3">
                        <label htmlFor="description" className="text-sm font-medium text-[#1f1b3a]">
                            Description
                        </label>
                        <textarea
                            id="description"
                            rows="5"
                            value={eventinfo.description || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                description: event.target.value
                            })}
                            className="resize-y rounded-lg border border-[#e8e1dc] bg-[#fdfaf7] px-3 py-3 outline-none focus:ring-2 focus:ring-[#5D1C34]"/>
                    </div>

                    {/* Error message */}
                    {error && (<p className="lg:col-span-3 text-sm text-red-600"> {error} </p>)}

                    {/* Buttons */}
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
