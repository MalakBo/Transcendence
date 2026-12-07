import { useEffect, useState } from 'react';
import { getMyEvents } from "../services/eventdetail.js"
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";


export function ViewEvent () {
    const { id } = useParams();
    const [eventDetail, setEventDetail] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect (() => {
        const loadEvents = async () => {
            try {
                const Event = await getMyEvents(id);
                console.log("heereeeee");
                setEventDetail(Event);
            }
            catch (error) {
                setError(error.message);
            }
            finally {
                setLoading(false);
            }
        }
        loadEvents();
    }, [id]);

    return (
        <div className="min-h-screen bg-[#f6f5fb] p-8">
            <div className="mx-auto max-w-4xl">

                {/* Header */}
                <div className="mb-8">
                    <button className="mb-5 text-purple-600 hover:underline">
                        ← Back to Events
                    </button>

                    <h1 className="text-3xl font-bold text-[#1f1b3a]">
                        Wedding Celebration
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Complete information about this event.
                    </p>
                </div>

                {/* Event information */}
                <div className="rounded-xl bg-white p-8 shadow-sm">

                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-xl font-bold">Event Information</h2>
                        <span className="rounded-full bg-purple-100 px-4 py-1 text-sm text-purple-700">
                            widding
                        </span>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <p className="text-sm text-gray-500">Event Title</p>
                            <p className="mt-1 font-semibold">{eventDetail.title}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Event Date</p>
                            <p className="mt-1 font-semibold">{eventDetail.eventDate}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Location</p>
                            <p className="mt-1 font-semibold">{eventDetail.location}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Guest Count</p>
                            <p className="mt-1 font-semibold">{eventDetail.guestCount}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Budget</p>
                            <p className="mt-1 font-semibold">{eventDetail.budget}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Created At</p>
                            <p className="mt-1 font-semibold">{eventDetail.updatedAt}</p>
                        </div>

                    </div>

                    <div className="mt-8 border-t pt-6">
                        <h3 className="mb-3 font-bold">Description</h3>
                        <p className="leading-relaxed text-gray-600">{eventDetail.description}</p>
                    </div>

                </div>
            </div>
        </div>
    );
}
