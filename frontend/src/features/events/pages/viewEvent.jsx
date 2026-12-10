import { useEffect, useState } from 'react';
import { getMyEvents, deleteEvent } from "../services/eventdetail.js"
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import { CalendarDays, MapPin, Users, Wallet, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { EditEvent } from "../components/editEvent.jsx";
// by basma
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function ViewEvent () {
    const { id } = useParams();
    const navigate = useNavigate();
    // by basma
    const { user } = useAuth();

    const isOrganizer = user?.role === "ORGANIZER";
    const isProvider = user?.role === "PROVIDER";
    const [eventDetail, setEventDetail] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selected, setSelected] = useState(0);
    const [editOpen, setEditOpen] = useState(false);
    useEffect (() => {
        const loadEvents = async () => {
            try {
                const Event = await getMyEvents(id);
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

    async function handleDelete() {
        setLoading(true);
        setError(null);

        try {
            await deleteEvent(id);
            navigate("/organizer/me");
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }

    const images = eventDetail.images || [];
    const info = [
        [CalendarDays, "Date", eventDetail.eventDate ? new Date(eventDetail.eventDate).toLocaleDateString("en-US", { dateStyle: "long" }) : "—"],
        [MapPin, "Location", eventDetail.location || "—"],
        [Users, "Guests", eventDetail.guestCount ?? "—"],
        [Wallet, "Budget", eventDetail.budget ? `${Number(eventDetail.budget).toLocaleString()} MAD` : "—"],
        [Sparkles, "Service", eventDetail.services?.join(", ") || "—"],
    ];

    if (loading) return <p className="p-10">Loading...</p>;
    if (error) return <p className="p-10 text-red-600">{error}</p>;

    return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
                {/* Main event content */}
                <section className="rounded-2xl bg-white p-7 shadow-sm sm:p-10 lg:p-12">
                    {/* Page heading and actions */}
                    <div className="mb-20 flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <h1 className="border-l-4 border-[#5D1C34] pl-4 font-serif text-4xl font-semibold">
                                Event Details
                            </h1>
                            <p className="mt-3 pl-5 text-base text-muted-foreground">
                                Everything about this event in one place.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">

    {isOrganizer && user?.id === eventDetail.organizerId && (
        <>
            <Button
                type="button"
                variant="outline"
                onClick={handleDelete}
                disabled={loading}
                className="border-red-200 px-6 text-red-700 hover:bg-red-50 hover:text-red-700"
            >
                {loading ? "Deleting..." : "Delete Event"}
            </Button>

            <Button
                type="button"
                onClick={() => setEditOpen(true)}
                className="bg-[#5D1C34] px-6 hover:bg-[#4a1629]"
            >
                Update Event
            </Button>
        </>
    )}

    {isProvider && (
        <Button
            asChild
            className="bg-[#5D1C34] px-6 hover:bg-[#4a1629]"
        >
            <Link to={`/bookings/request/${id}`}>
                Send Booking Request
            </Link>
        </Button>
    )}

</div>
                    </div>

                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">

                        {/* Gallery */}
                        <div>
                            <div className="h-80 overflow-hidden rounded-2xl bg-[#f3e6dc] sm:h-[26rem]">
                                {images.length > 0 ? (
                                    <img
                                        src={images[selected]}
                                        alt={eventDetail.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-gray-400">
                                        No event images
                                    </div>
                                )}
                            </div>

                            {images.length > 1 && (
                                <div className="mt-5 grid grid-cols-4 gap-4 sm:grid-cols-5">
                                    {images.map((src, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setSelected(i)}
                                            className={`h-20 overflow-hidden rounded-xl ${
                                                i === selected
                                                    ? "ring-2 ring-[#5D1C34]"
                                                    : "border border-[#efe6dc]"
                                            }`}
                                        >
                                            <img
                                                src={src}
                                                alt=""
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Event information */}
                        <div className="flex flex-col justify-center">
                            <div>
                                <span className="inline-block rounded-full bg-[#f1dfe5] px-4 py-2 text-sm font-semibold text-[#5D1C34]">
                                    {eventDetail.eventType}
                                </span>

                                <h2 className="mb-8 mt-5 font-serif text-4xl font-semibold leading-tight">
                                    {eventDetail.title}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
                                {info.map(([Icon, label, value]) => (
                                    <div key={label} className="flex items-start gap-4">
                                        <div className="rounded-xl bg-[#faf6f1] p-3">
                                            <Icon size={20} className="text-[#5D1C34]" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="mb-2 text-sm text-muted-foreground">
                                                {label}
                                            </p>
                                            <p className="font-medium leading-6">
                                                {value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mt-14 border-t border-[#efe6dc] pt-9">
                        <h3 className="border-l-4 border-[#5D1C34] pl-4 font-serif text-2xl font-semibold">
                            About This Event
                        </h3>

                        <p className="mt-5 max-w-5xl pl-5 text-base leading-8 text-muted-foreground">
                            {eventDetail.description || "No description provided."}
                        </p>
                    </div>
                </section>
                {isOrganizer && user?.id === eventDetail.organizerId && (
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="font-serif text-2xl text-[#5D1C34]">
                                Update Event
                            </DialogTitle>
                        </DialogHeader>

                        {/* We'll put the update form here */}
                        <EditEvent
                            eventDetail={eventDetail}
                            onClose={() => setEditOpen(false)}
                            onUpdated={(updatedEvent) => setEventDetail(updatedEvent)}
                        />
                    </DialogContent>
                </Dialog>
                )}
            </main>
        </div>
    );

}