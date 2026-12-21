import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getEventById, deleteEvent } from "../services/eventdetail.js";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EditEvent } from "../components/editEvent.jsx";
export function ViewEvent() {
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const [eventDetail, setEventDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editOpen, setEditOpen] = useState(false);
    useEffect(() => {
        async function loadEvent() {
            try {
                const event = await getEventById(id);
                setEventDetail(event);
            }
            catch (error) {
                setError(error.message);
            }
            finally {
                setLoading(false);
            }
        }
        loadEvent();
    }, [id]);

    const isOwner = user.role === "ORGANIZER" && eventDetail?.organizerId === user.id;

    async function handleDelete() {
        if (!isOwner)
            return;
        try {
            await deleteEvent(id);
            navigate("/organizer/me");
        }
        catch (error) {
            setError(error.message);
        }
    }
<<<<<<< Updated upstream
=======
    function handleUpdated(updatedEvent) {
        if (updatedEvent) {
            setEventDetail(updatedEvent);
        }
        setEditOpen(false);
    }
>>>>>>> Stashed changes
    if (loading) {
        return <p>Loading event...</p>;
    }
    if (error) {
        return <p>{error}</p>;
    }
    if (!eventDetail) {
        return <p>Event not found.</p>;
    }
    const eventImage = eventDetail.images?.[0];
    return (
        <div className="min-h-screen bg-[#F2E9E5] px-4 py-12">
            <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
<<<<<<< Updated upstream
                {/*the header*/}
=======
                {/* Header */}
>>>>>>> Stashed changes
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="border-l-[3px] border-[#65152D] pl-3">
                        <h1 className="font-serif text-2xl font-bold text-[#242124]">
                            Event Details
                        </h1>
                        <p className="text-sm text-[#756C70]">
                            Everything about this event.
                        </p>
                    </div>
                    {isOwner && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="border-[#E5DDD5] text-[#65152D] hover:bg-[#F7F4F0]"
<<<<<<< Updated upstream
                                onClick={handleDelete} >
=======
                                onClick={handleDelete}
                            >
>>>>>>> Stashed changes
                                Delete Event
                            </Button>
                            <Button
                                className="bg-[#65152D] text-white hover:bg-[#490E20]"
<<<<<<< Updated upstream
                                onClick={() => setEditOpen(true)} >
                                Update Event
                            </Button>
                        </div> )}
=======
                                onClick={() => setEditOpen(true)}
                            >
                                Update Event
                            </Button>
                        </div>
                    )}
>>>>>>> Stashed changes
                    {!isOwner && user?.role === "PROVIDER" && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => navigate(`/organizer/${eventDetail.organizerId}`)}>
                                View Organizer Profile
                            </Button>
                            <Button
                                className="bg-[#65152D] text-white hover:bg-[#490E20]"
                                onClick={() => navigate(`/bookings/request/${eventDetail.id}`)}>
                                Send Booking Request
                            </Button>
                        </div>
                    )}
                </div>
<<<<<<< Updated upstream
                {/*the event content*/}
=======
                {/* Main event content */}
>>>>>>> Stashed changes
                <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                    <div>
                        {eventImage ? (
                            <img
                                src={eventImage}
                                alt={eventDetail.title}
                                className="h-[230px] w-full rounded-xl object-cover"/>)
                                : ( <div className="flex h-[230px] items-center justify-center rounded-xl bg-[#F7F4F0] text-[#756C70]">
                                No event picture
                            </div> )}
                    </div>
                    <div>
                        <span className="inline-block rounded-full bg-[#F3E5EA] px-4 py-1 text-xs font-semibold text-[#65152D]">
                            {eventDetail.eventType}
                        </span>
                        <h2 className="mt-2 text-xl font-bold text-[#242124]">
                            {eventDetail.title}
                        </h2>
                        <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-6 text-sm">
                            <div>
                                <p className="text-[#756C70]">Date</p>
                                <p className="mt-1 text-[#242124]">
                                    {new Date(eventDetail.eventDate).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-[#756C70]">Location</p>
                                <p className="mt-1 text-[#242124]">
                                    {eventDetail.location}
                                </p>
                            </div>
                            <div>
                                <p className="text-[#756C70]">Guests</p>
                                <p className="mt-1 text-[#242124]">
                                    {eventDetail.guestCount}
                                </p>
                            </div>
                            <div>
                                <p className="text-[#756C70]">Budget</p>
                                <p className="mt-1 text-[#242124]">
                                    {eventDetail.budget?.toLocaleString()} MAD
                                </p>
                            </div>
                            <div>
                                <p className="text-[#756C70]">Service</p>
                                <p className="mt-1 text-[#242124]">
                                    {eventDetail.services?.join(", ") || "No services"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
<<<<<<< Updated upstream
                {/*description*/}
=======
                {/* Description */}
>>>>>>> Stashed changes
                <div className="mt-7 border-t border-[#E5DDD5] pt-5">
                    <h3 className="border-l-[3px] border-[#65152D] pl-3 font-serif font-bold text-[#242124]">
                        Description
                    </h3>
                    <p className="mt-2 pl-4 text-sm text-[#756C70]">
                        {eventDetail.description || "No description provided."}
                    </p>
                </div>
            </div>
<<<<<<< Updated upstream
            {/*edit event popup*/}
=======
            {/* Edit Event popup */}
>>>>>>> Stashed changes
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Event</DialogTitle>
                    </DialogHeader>
                    <EditEvent
                        eventDetail={eventDetail}
                        onClose={() => setEditOpen(false)}
<<<<<<< Updated upstream
=======
                        onUpdated={handleUpdated}
>>>>>>> Stashed changes
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
