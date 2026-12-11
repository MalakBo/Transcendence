import { useState, useEffect } from "react";
import { getEventById } from "../services/eventdetail.js";
import { useNavigate } from "react-router-dom";
import { PatchEvent } from "../services/updateEvent.js";
import { useParams } from "react-router-dom";


export function EditEvent({ eventDetail, onClose, onUpdated }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [newImages, setNewImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [eventInfo, setEventInfo] = useState({
        title: eventDetail.title || "",
        eventType: eventDetail.eventType || "",
        eventDate: eventDetail.eventDate
            ? eventDetail.eventDate.slice(0, 10)
            : "",
        location: eventDetail.location || "",
        guestCount: eventDetail.guestCount || "",
        budget: eventDetail.budget || "",
        description: eventDetail.description || "",
        services: eventDetail.services || []
    });
    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await PatchEvent(eventInfo, eventDetail.id, newImages);
            // Reload the event to get the saved image URLs
            const updatedEvent = await getEventById(eventDetail.id);
            onUpdated(updatedEvent);
            onClose();
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }
    function handleImagesChange(event) {
        const files = Array.from(event.target.files || []);
        if (files.length > 5) {
            setError("You can select a maximum of 5 images.");
            setNewImages([]);
            setImagePreviews([]);
            event.target.value = "";
            return;
        }
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (files.some(file => !allowedTypes.includes(file.type))) {
            setError("Only JPEG, PNG and WebP images are allowed.");
            event.target.value = "";
            return;
        }
        if (files.some(file => file.size > 5 * 1024 * 1024)) {
            setError("Each image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }
        setNewImages(files);
        setImagePreviews(files.map(file => URL.createObjectURL(file)));
        setError(null);
    }
    return (
        <form onSubmit={handleSubmet} className="space-y-5">
           {/* Event Photos */}
            <div>
                <label className="mb-3 block text-sm font-medium text-[#1f1b3a]">
                    Event Photos
                </label>

                {/* Show new photos if selected, otherwise show existing photos */}
                <div className="grid grid-cols-3 gap-3">

                    {imagePreviews.length > 0 ? (
                        imagePreviews.map((image, index) => (
                            <img
                                key={index}
                                src={image}
                                alt={`New event photo ${index + 1}`}
                                className="h-24 w-full rounded-lg object-cover"
                            />
                        ))
                    ) : (
                        (eventDetail.images || []).map((image, index) => (
                            <img
                                key={index}
                                src={image}
                                alt={`Current event photo ${index + 1}`}
                                className="h-24 w-full rounded-lg object-cover"
                            />
                        ))
                    )}

                </div>

                {newImages.length > 0 && (
                    <p className="mt-3 text-sm font-medium text-[#5D1C34]">
                        {newImages.length} new photo(s) selected. Previous photos will be replaced.
                    </p>
                )}

                <label className="mt-4 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#5D1C34] px-4 py-4 text-sm font-medium text-[#5D1C34] transition hover:bg-[#f1dfe5]">
                    <span>
                        {newImages.length > 0 ? "Choose different photos" : "Replace event photos"}
                    </span>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleImagesChange}
                        className="hidden"
                    />
                </label>

                <p className="mt-2 text-xs text-muted-foreground">
                    Maximum 5 photos. Selecting new photos replaces the existing gallery.
                </p>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Title
                </label>
                <input
                    type="text"
                    placeholder="Enter event title"
                    value={eventInfo.title || ""}
                    onChange={(event) => setEventInfo({
                        ...eventInfo,
                        title: event.target.value
                    })}
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Type
                </label>
                <select
                    value={eventInfo.eventType || ""}
                    onChange={(event) => setEventInfo({
                        ...eventInfo,
                        eventType: event.target.value
                    })}
                    className="w-full rounded-lg border border-[#e7d9cc] bg-white p-3 outline-none focus:border-[#5D1C34]"
                >
                    <option value="">Select event type</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Conference">Conference</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Event Date
                </label>
                <input
                    type="date"
                    value={eventInfo.eventDate || ""}
                    onChange={(event) => setEventInfo({
                        ...eventInfo,
                        eventDate: event.target.value
                    })}
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Location
                </label>
                <input
                    type="text"
                    placeholder="Enter location"
                    value={eventInfo.location || ""}
                    onChange={(event) => setEventInfo({
                        ...eventInfo,
                        location: event.target.value
                    })}
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>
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
                                checked={(eventInfo.services || []).includes(service)}
                                onChange={(event) => {
                                    const services = event.target.checked
                                        ? [...(eventInfo.services || []), service]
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
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                        Guest Count
                    </label>
                    <input
                        type="number"
                        value={eventInfo.guestCount || ""}
                        onChange={(event) => setEventInfo({
                            ...eventInfo,
                            guestCount: event.target.value
                        })}
                        className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                    />
                </div>
                <div>
                    <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                        Budget (MAD)
                    </label>
                    <input
                        type="number"
                        value={eventInfo.budget || ""}
                        onChange={(event) => setEventInfo({
                            ...eventInfo,
                            budget: event.target.value
                        })}
                        className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                    />
                </div>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium text-[#1f1b3a]">
                    Description
                </label>
                <textarea
                    placeholder="Describe your event"
                    rows={4}
                    value={eventInfo.description || ""}
                    onChange={(event) => setEventInfo({
                        ...eventInfo,
                        description: event.target.value
                    })}
                    className="w-full rounded-lg border border-[#e7d9cc] p-3 outline-none focus:border-[#5D1C34]"
                />
            </div>
            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}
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
                    className="rounded-lg bg-[#5D1C34] px-6 py-2.5 text-white hover:bg-[#4a1629] disabled:opacity-50"
                >
                    {loading ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </form>
    );

}