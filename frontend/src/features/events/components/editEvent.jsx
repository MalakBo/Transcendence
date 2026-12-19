
import { use, useState } from "react";
import { PatchEvent } from "../services/updateEvent.js";
import { useNavigate } from "react-router-dom";

export function EditEvent({ eventDetail, onClose, onUpdated }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const navigate = useNavigate();
    const [eventInfo, setEventInfo] = useState({
        title: eventDetail.title || "",
        eventType: eventDetail.eventType || "",
        eventDate: eventDetail.eventDate
            ? eventDetail.eventDate.slice(0, 10)
            : "",
        location: eventDetail.location || "",
        guestCount: eventDetail.guestCount ?? "",
        budget: eventDetail.budget ?? "",
        description: eventDetail.description || "",
        services: eventDetail.services || []
    });

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await PatchEvent(eventInfo, eventDetail.id);

            onUpdated({
                ...eventDetail,
                ...eventInfo
            });

            onClose();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">

            {/* Event Title */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Title
                </label>

                <input
                    type="text"
                    placeholder="Enter event title"
                    value={eventInfo.title}
                    onChange={(event) =>
                        setEventInfo({
                            ...eventInfo,
                            title: event.target.value
                        })
                    }
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            {/* Event Type */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Type
                </label>

                <select
                    value={eventInfo.eventType}
                    onChange={(event) =>
                        setEventInfo({
                            ...eventInfo,
                            eventType: event.target.value
                        })
                    }
                    className="w-full rounded-lg border border-[#e7d9cc] bg-white p-3 outline-none focus:border-[#5D1C34]"
                >
                    <option value="">Select event type</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Conference">Conference</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            {/* Event Date */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Date
                </label>

                <input
                    type="date"
                    value={eventInfo.eventDate}
                    onChange={(event) =>
                        setEventInfo({
                            ...eventInfo,
                            eventDate: event.target.value
                        })
                    }
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            {/* Location */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Location
                </label>

                <input
                    type="text"
                    placeholder="Enter location"
                    value={eventInfo.location}
                    onChange={(event) =>
                        setEventInfo({
                            ...eventInfo,
                            location: event.target.value
                        })
                    }
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            {/* Services */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Services
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                        "Music / DJ",
                        "Catering",
                        "Decoration",
                        "Photography",
                        "Lighting",
                        "Transportation",
                        "other"
                    ].map((service) => (
                        <label
                            key={service}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e7d9cc] p-3 hover:bg-[#faf6f1]"
                        >
                            <input
                                type="checkbox"
                                checked={eventInfo.services.includes(service)}
                                onChange={(event) => {
                                    const services = event.target.checked
                                        ? [...eventInfo.services, service]
                                        : eventInfo.services.filter(
                                            (item) => item !== service
                                        );

                                    setEventInfo({
                                        ...eventInfo,
                                        services
                                    });
                                }}
                                className="accent-[#5D1C34]"
                            />

                            <span className="text-sm">{service}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Guest Count and Budget */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                        Guest Count
                    </label>

                    <input
                        type="number"
                        value={eventInfo.guestCount}
                        onChange={(event) =>
                            setEventInfo({
                                ...eventInfo,
                                guestCount: event.target.value
                            })
                        }
                        className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                        Budget (MAD)
                    </label>

                    <input
                        type="number"
                        value={eventInfo.budget}
                        onChange={(event) =>
                            setEventInfo({
                                ...eventInfo,
                                budget: event.target.value
                            })
                        }
                        className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                    />
                </div>
            </div>

            {/* Description */}
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Description
                </label>

                <textarea
                    placeholder="Describe your event"
                    rows={4}
                    value={eventInfo.description}
                    onChange={(event) =>
                        setEventInfo({
                            ...eventInfo,
                            description: event.target.value
                        })
                    }
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-[#efe6dc] pt-5">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-[#e7d9cc] px-5 py-2.5 text-[#5D1C34] hover:bg-[#faf6f1]"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    onClick={() => navigate("/organizer/me")}
                    className="rounded-lg bg-[#5D1C34] px-6 py-2.5 text-white hover:bg-[#4a1629] disabled:opacity-50"
                >
                    {loading ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </form>
    );
}
