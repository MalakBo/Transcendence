import { useEffect, useState } from 'react';
import { getEventById, deleteEvent } from "../services/eventdetail.js";import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import { CalendarDays, MapPin, Users, Wallet, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { EditEvent } from "../components/editEvent.jsx";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate, useParams } from "react-router-dom";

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


    const isOwner =
        isOrganizer &&
        Boolean(user?.id) &&
        eventDetail.organizerId === user.id;
    useEffect (() => {
        const loadEvents = async () => {
            try {
                const Event = await getEventById(id);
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
        if (!isOwner) return;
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
            <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">

                {/* Event card */}
                <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-8 lg:p-10">

                    {/* Page heading and actions */}
                    <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="border-l-4 border-[#5D1C34] pl-4 font-serif text-3xl font-semibold sm:text-4xl">
                                Event Details
                            </h1>

                            <p className="mt-2 pl-5 text-sm text-muted-foreground sm:text-base">
                                Everything about this event in one place.
                            </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {/* Organizer actions */}
                        {isOwner && (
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
                        {/* by basma  */}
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

                    {/* Gallery and event information */}
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-9">

                        {/* Gallery */}
                        <div className="min-w-0">
                            <div className="aspect-[1.62] w-full overflow-hidden rounded-2xl bg-[#f3e6dc]">
                                {images.length > 0 ? (
                                    <img
                                        src={images[selected]}
                                        alt={eventDetail.title || "Event image"}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-gray-400">
                                        No event images
                                    </div>
                                )}
                            </div>

                            {/* Thumbnails */}
                            {images.length > 1 && (
                                <div className="mt-3 grid grid-cols-4 gap-3 sm:gap-4">
                                    {images.map((src, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setSelected(i)}
                                            className={`aspect-[1.6] w-full overflow-hidden rounded-xl transition ${
                                                i === selected
                                                    ? "ring-2 ring-[#5D1C34] ring-offset-2"
                                                    : "border border-[#efe6dc] hover:opacity-80"
                                            }`}
                                        >
                                            <img
                                                src={src}
                                                alt={`Event image ${i + 1}`}
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Event information */}
                        <div className="min-w-0 self-start">

                            <span className="inline-block rounded-full bg-[#f1dfe5] px-4 py-1.5 text-sm font-semibold text-[#5D1C34]">
                                {eventDetail.eventType}
                            </span>

                            <h2 className="mb-6 mt-4 break-words font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                                {eventDetail.title}
                            </h2>

                            {/* Event details grid */}
                            <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
                                {info.map(([Icon, label, value]) => (
                                    <div
                                        key={label}
                                        className="flex min-w-0 items-start gap-3"
                                    >
                                        <div className="pt-0.5">
                                            <Icon
                                                size={18}
                                                className="text-[#5D1C34]"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="mb-1 text-sm text-muted-foreground">
                                                {label}
                                            </p>

                                            <p className="break-words font-medium leading-6">
                                                {value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mt-8 border-t border-[#efe6dc] pt-6 sm:mt-8">
                        <h3 className="border-l-4 border-[#5D1C34] pl-4 font-serif text-2xl font-semibold">
                            Description
                        </h3>

                        <p className="mt-4 pl-5 text-base leading-8 text-muted-foreground">
                            {eventDetail.description || "No description provided."}
                        </p>
                    </div>
                </section>

                {/* Update event dialog */}
                {isOwner && (
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="font-serif text-2xl text-[#5D1C34]">
                                Update Event
                            </DialogTitle>
                        </DialogHeader>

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