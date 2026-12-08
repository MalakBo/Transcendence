import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, UserRound, Bell, LogOut } from "lucide-react";
import { postEvent } from "../services/createEventsStatus.js";
import { useState } from "react";

export function CreateEvent() {
    const navigate = useNavigate();
    const [eventinfo, setEventinfo] = useState({});
    // const [loading, setLoading] = useState(false);
    // const [error, setError] = useState(null);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await postEvent(eventinfo);
            navigate("/events");
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#f6f5fb] text-[#1f1b3a]">

            <main className="w-full max-w-[760px] mx-auto py-10 px-5 flex flex-col">
                <header className="flex items-center justify-between px-6 sm:px-10 py-3 bg-white border-b border-[#dcd9ec]">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="flex items-center gap-3"
                    >
                        <span className="w-10 h-10 rounded-full bg-[#4b3ba8] text-white grid place-items-center font-bold">
                            E
                        </span>
                        <span className="font-bold text-lg">transcendent</span>
                    </button>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            aria-label="Profile"
                            onClick={() => navigate("/profile")}
                            className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]"
                        >
                            <UserRound size={18} />
                        </button>
                        <button
                            type="button"
                            aria-label="Notifications"
                            onClick={() => navigate("/notifications")}
                            className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]"
                        >
                            <Bell size={18} />
                        </button>
                        <button
                            type="button"
                            aria-label="Log out"
                            className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>
                <div className="mb-8">
                    <h1 className="text-5xl font-bold pb-4 border-b border-[#dcd9ec]">
                        Create Event
                    </h1>
                    <p className="text-base text-[#6b6788] mt-4">
                        Create your first event and start planning something memorable.
                    </p>
                </div>

                <form onSubmit={handleSubmet} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 bg-white border border-[#dcd9ec] rounded-xl p-6 sm:p-7">

                    <div className="flex flex-col gap-2">
                        {/* <label htmlFor="fullName" className="text-sm font-semibold">
                            Full name
                        </label> */}
                        {/* <input
                            value={eventinfo.eventName || ""}
                            onChange={(event) => {
                            setEventsinfo({
                                ...eventinfo,
                                eventName: event.target.value
                            });
                            }}
                            id="fullName"
                            name="fullName"
                            type="text"
                            required
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#4b3ba8]"
                        /> */}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="eventName" className="text-sm font-semibold">
                            Event title
                        </label>
                        <input
                            id="eventName"
                            name="eventName"
                            type="text"
                            required
                            value={eventinfo.title || ""}
                           onChange={(event) => setEventinfo({
                            ...eventinfo,
                            title: event.target.value
                        })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#4b3ba8]"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="type" className="text-sm font-semibold">
                            Type
                        </label>
                        <select
                            id="type"
                            name="type"
                            required
                            value={eventinfo.eventType || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                eventType: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5 bg-white"
                        >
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
                        <label htmlFor="services" className="text-sm font-semibold">
                            Services
                        </label>
                        <select
                            id="services"
                            name="services"
                            multiple
                            size="3"
                            value={eventinfo.services || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                services: Array.from(event.target.selectedOptions, option => option.value)
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5 bg-white"
                        >
                            <option value="Catering">Catering</option>
                            <option value="Photography">Photography</option>
                            <option value="Music / DJ">Music / DJ</option>
                            <option value="Decoration">Decoration</option>
                        </select>
                    </div>

                    {/* Date */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="date" className="text-sm font-semibold">
                            Date
                        </label>
                        <input
                            id="date"
                            name="date"
                            type="date"
                            required
                            value={eventinfo.eventDate || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                eventDate: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5"
                        />
                    </div>

                    {/* Guests */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="guestCount" className="text-sm font-semibold">
                            Guest count
                        </label>
                        <input
                            id="guestCount"
                            name="guestCount"
                            type="number"
                            min="1"
                            required
                            value={eventinfo.guestCount || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                guestCount: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5"
                        />
                    </div>

                    {/* Location */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="location" className="text-sm font-semibold">
                            Location
                        </label>
                        <input
                            id="location"
                            name="location"
                            type="text"
                            required
                            value={eventinfo.location || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                location: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5"
                        />
                    </div>

                    {/* Budget */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="budget" className="text-sm font-semibold">
                            Budget
                        </label>
                        <input
                            id="budget"
                            name="budget"
                            type="number"
                            min="0"
                            value={eventinfo.budget || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                budget: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5"
                        />
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-2">
                        <label htmlFor="description" className="text-sm font-semibold">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows="4"
                            value={eventinfo.description || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                description: event.target.value
                            })}
                            className="border border-[#dcd9ec] rounded-lg px-3 py-2.5 resize-y"
                        />
                    </div>

                    {/* <div className="sm:col-span-2 flex flex-col gap-2">
                        <label htmlFor="picture" className="text-sm font-semibold">
                            Event picture
                        </label>
                        <label
                            htmlFor="picture"
                            className="border border-dashed border-[#dcd9ec] rounded-lg p-6 text-center text-[#6b6788] cursor-pointer hover:border-[#4b3ba8] hover:text-[#4b3ba8]"
                        >
                            <Upload className="mx-auto mb-2" />
                            Choose an image
                        </label>
                        <input
                            id="picture"
                            name="picture"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            // value={eventinfo.picture || ""}
                            onChange={(event) => setEventinfo({
                                ...eventinfo,
                                picture: event.target.files[0]
                            })}
                        />
                    </div> */}

                    <div className="sm:col-span-2 flex justify-end gap-3 mt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/events")}
                        >
                            Cancel
                        </Button>

                        <Button type="submit" className="bg-[#4b3ba8] hover:bg-[#3a2d88]">
                            Create Event
                        </Button>
                    </div>

                </form>
            </main>
        </div>
    );
}
