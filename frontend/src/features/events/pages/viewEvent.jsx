
import { useEffect, useState } from 'react';
import { getEventById, deleteEvent, updateEventImage } from "../services/eventdetail.js";
import { useNavigate, useParams, Link } from "react-router-dom";
import { CalendarDays, MapPin, Users, Wallet, Sparkles, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EditEvent } from "../components/editEvent.jsx";
import { useAuth } from "@/context/AuthContext";

export function ViewEvent() {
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

    const [imageUpdating, setImageUpdating] = useState(false);
    const [imageError, setImageError] = useState(null);

    // Original ownership check from main.
    const isOwner =
        isOrganizer &&
        Boolean(user?.id) &&
        eventDetail.organizerId === user.id;

    // Ownership check from event branch.
    const isEventOwner =
        user?.role === "ORGANIZER" &&
        String(eventDetail.organizerId) === String(user?.id);

    // Load event details.
    useEffect(() => {
        const loadEvents = async () => {
            try {
                setLoading(true);
                setError(null);

                const event = await getEventById(id);
                setEventDetail(event);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        loadEvents();
    }, [id]);

    // Delete the event.
    async function handleDelete() {
        if (!isOwner) return;

        setLoading(true);
        setError(null);

        try {
            await deleteEvent(id);
            navigate("/organizer/me");
        } catch (error) {
            setError(error.message);
            setLoading(false);
        }
    }

    // Delete an existing photo.
    async function handleRemoveImage(index) {
        setImageUpdating(true);
        setImageError(null);

        try {
            const updatedEvent = await updateEventImage(
                id,
                "delete",
                index
            );

            setEventDetail(updatedEvent);
        } catch (error) {
            setImageError(error.message);
        } finally {
            setImageUpdating(false);
        }
    }

    // Upload a photo into an empty slot.
    async function handleAddImage(index, event) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setImageError("Please select a JPEG, PNG or WebP image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setImageError("Each image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }

        setImageUpdating(true);
        setImageError(null);

        try {
            const updatedEvent = await updateEventImage(
                id,
                "add",
                index,
                file
            );

            setEventDetail(updatedEvent);
            setSelected(index);
        } catch (error) {
            setImageError(error.message);
        } finally {
            setImageUpdating(false);
            event.target.value = "";
        }
    }

    // Always display five photo positions.
    const images = Array.from(
        { length: 5 },
        (_, index) => eventDetail.images?.[index] || ""
    );

    // Find the currently selected image, or the first available image.
    const activeImageIndex = images[selected]
        ? selected
        : images.findIndex(Boolean);

    const activeImage =
        activeImageIndex !== -1 ? images[activeImageIndex] : "";

    // Owners see all five slots. Providers see only uploaded photos.
    const gallerySlots = isEventOwner
        ? images.map((src, index) => ({ src, index }))
        : images
            .map((src, index) => ({ src, index }))
            .filter(({ src }) => Boolean(src));

    const info = [
        [
            CalendarDays,
            "Date",
            eventDetail.eventDate
                ? new Date(eventDetail.eventDate).toLocaleDateString(
                    "en-US",
                    { dateStyle: "long" }
                )
                : "—"
        ],
        [MapPin, "Location", eventDetail.location || "—"],
        [Users, "Guests", eventDetail.guestCount ?? "—"],
        [
            Wallet,
            "Budget",
            eventDetail.budget != null
                ? `${Number(eventDetail.budget).toLocaleString()} MAD`
                : "—"
        ],
        [
            Sparkles,
            "Service",
            eventDetail.services?.join(", ") || "—"
        ]
    ];

    if (loading) {
        return <p className="p-10">Loading...</p>;
    }

    if (error) {
        return <p className="p-10 text-red-600">{error}</p>;
    }

    return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">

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
                                        Delete Event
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

                            {/* Provider action from event branch */}
                            {isProvider && eventDetail.organizerId && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        navigate(`/organizer/${eventDetail.organizerId}`)
                                    }
                                    className="border-[#5D1C34] bg-[#5D1C34] px-6 text-white hover:bg-[#4a1629] hover:text-white"
                                >
                                    View Profile
                                </Button>
                            )}

                            {/* Provider action from main */}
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

                        {/* Event gallery */}
                        <div className="min-w-0">

                            {/* Main selected image */}
                            <div className="aspect-[1.62] w-full overflow-hidden rounded-2xl bg-[#f3e6dc]">
                                {activeImage ? (
                                    <img
                                        src={activeImage}
                                        alt={eventDetail.title || "Event image"}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-gray-400">
                                        No event images
                                    </div>
                                )}
                            </div>

                            {/* Five photo slots */}
                            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">

                                {gallerySlots.map(({ src, index }) => (
                                    <div
                                        key={index}
                                        className="relative aspect-[1.2] min-w-0"
                                    >
                                        {src ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelected(index)}
                                                    disabled={imageUpdating}
                                                    className={`h-full w-full overflow-hidden rounded-xl ${
                                                        activeImageIndex === index
                                                            ? "ring-2 ring-[#5D1C34] ring-offset-2"
                                                            : "border border-[#efe6dc] hover:opacity-80"
                                                    }`}
                                                >
                                                    <img
                                                        src={src}
                                                        alt={`Event image ${index + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </button>

                                                {/* Delete photo button */}
                                                {isEventOwner && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(index)}
                                                        disabled={imageUpdating}
                                                        aria-label={`Delete photo ${index + 1}`}
                                                        className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700 disabled:opacity-50"
                                                    >
                                                        <X size={15} />
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            /* Empty slot: upload photo */
                                            isEventOwner && (
                                                <label
                                                    htmlFor={`event-image-${index}`}
                                                    className={`flex h-full w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-[#d9c5cc] bg-[#faf6f1] text-[#5D1C34] transition hover:border-[#5D1C34] hover:bg-[#f3e6dc] ${
                                                        imageUpdating
                                                            ? "pointer-events-none opacity-50"
                                                            : ""
                                                    }`}
                                                >
                                                    <input
                                                        id={`event-image-${index}`}
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        className="hidden"
                                                        disabled={imageUpdating}
                                                        onChange={(event) =>
                                                            handleAddImage(index, event)
                                                        }
                                                    />

                                                    <Plus size={25} />
                                                </label>
                                            )
                                        )}
                                    </div>
                                ))}

                            </div>

                            {imageUpdating && (
                                <p className="mt-3 text-sm text-muted-foreground">
                                    Updating photos...
                                </p>
                            )}

                            {imageError && (
                                <p className="mt-3 text-sm text-red-600">
                                    {imageError}
                                </p>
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

                        <p className="mt-4 whitespace-pre-wrap pl-5 text-base leading-8 text-muted-foreground">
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
                                onUpdated={(updatedEvent) => {
                                    setEventDetail(updatedEvent);
                                    setEditOpen(false);
                                }}
                            />
                        </DialogContent>
                    </Dialog>
                )}

            </main>
        </div>
    );
}
