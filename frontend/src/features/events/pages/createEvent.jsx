
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { postEvent } from "../services/createEventsStatus.js";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

export function CreateEvent() {
    const navigate = useNavigate();
    const [eventinfo, setEventinfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pictures, setPictures] = useState([]);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const data = new FormData();
            Object.entries(eventinfo).forEach(([key, value]) =>
                data.append(key, Array.isArray(value) ? JSON.stringify(value) : value)
            );
            pictures.forEach(file => data.append("images", file));
            await postEvent(data);;
            navigate("/organizer/me");
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }
    function handlePictures(e) {
        const files = Array.from(e.target.files);
        setPictures(prev => [...prev, ...files].slice(0, 5));
        e.target.value = "";
    }

    function removePicture(index) {
        setPictures(prev => prev.filter((_, i) => i !== index));
    }
    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
                {/* Card with the form */}
                <form onSubmit={handleSubmet}
                    className="grid grid-cols-1 gap-x-5 gap-y-5 lg:grid-cols-3">
                        {/* Page title */}
                    <div className="lg:col-span-3 mb-2">
                        <h1 className=" pl-3 font-serif text-3xl font-semibold">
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
                            <option value="Music & DJ">Music & DJ</option>
                            <option value="Decoration">Decoration</option>
                            <option value="Videography">Videography</option>
                            <option value="Venue">Venue</option>
                            <option value="Beauty & Makeup">Beauty & Makeup</option>
                            <option value="Event planning">Event planning</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Cake & Pastry">Cake & Pastry</option>
                            <option value="Entertainment">Entertainment</option>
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
                    {/* Pictures */}
                    <div className="flex flex-col gap-2 lg:col-span-3">
                        <label className="text-sm font-medium text-[#1f1b3a]">
                            Event pictures ({pictures.length}/5)
                        </label>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                            {pictures.map((file, i) => (
                                <div key={i} className="relative h-28 overflow-hidden rounded-xl border border-[#e8e1dc]">
                                    <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                                    <button
                                        type="button"
                                        aria-label="Remove picture"
                                        onClick={() => removePicture(i)}
                                        className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white/90 text-[#5D1C34] shadow">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}

                            {pictures.length < 5 && (
                                <label className="grid h-28 cursor-pointer place-items-center rounded-xl border border-dashed border-[#d9c6b6] bg-[#fdfaf7] text-sm text-muted-foreground hover:bg-[#faf6f1]">
                                    <span className="flex flex-col items-center gap-1">
                                        <ImagePlus size={20} className="text-[#5D1C34]" /> Add
                                    </span>
                                    <input type="file" accept="image/*" multiple hidden onChange={handlePictures} />
                                </label>
                            )}
                        </div>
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
