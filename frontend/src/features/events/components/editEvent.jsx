import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PatchEvent } from "../services/updateEvent.js";
import { useParams } from "react-router-dom";


export function EditEvent () {
    const { id } = useParams();
    const navigate = useNavigate();
    const [eventInfo, setEventInfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await PatchEvent(eventInfo, id);
        }
        catch(error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#f6f5fb] p-8">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm">

                <h1 className="mb-2 text-2xl font-bold text-[#1f1b3a]">
                    Edit Event
                </h1>

                <p className="mb-8 text-gray-500">
                    Update your event information.
                </p>

                <form onSubmit={handleSubmet} className="space-y-5">

                    <div>
                        <label className="mb-2 block font-medium">Event Title</label>
                        <input
                            type="text"
                            placeholder="Enter event title"
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Event Type</label>
                        <select className="w-full rounded-lg border p-3">
                            <option value="">Select event type</option>
                            <option value="Wedding">Wedding</option>
                            <option value="Birthday">Birthday</option>
                            <option value="Conference">Conference</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Event Date</label>
                        <input
                            type="date"
                            event={eventInfo.eventDate || ""}
                            onChange={(event) => setEventInfo({
                                ...eventInfo,
                                eventDate: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Location</label>
                        <input
                            type="text"
                            placeholder="Enter location"
                            event={eventInfo.location || ""}
                            onChange={(event) => setEventInfo({
                                ...eventInfo,
                                location: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Guest Count</label>
                        <input
                            type="number"
                            placeholder="Number of guests"
                            event={eventInfo.guestCount || ""}
                            onChange={(event) => setEventInfo({
                                ...eventInfo,
                                guestCount: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Budget</label>
                        <input
                            type="number"
                            placeholder="Enter budget"
                            event={eventInfo.budget || ""}
                            onChange={(event) => setEventInfo({
                                ...eventInfo,
                                budget: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Description</label>
                        <textarea
                            placeholder="Describe your event"
                            rows="4"
                            event={eventInfo.description || ""}
                            onChange={(event) => setEventInfo({
                                ...eventInfo,
                                description: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            className="rounded-lg border px-5 py-2"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-purple-600 px-5 py-2 text-white"
                        >
                            Save Changes
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}