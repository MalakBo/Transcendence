
import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { uploadAvatar, uploadCover } from "../services/avatarService.js";
import { getProfile } from "../services/eventService.js";
import { getBookings } from "../../bookings/services/bookingServices.js";
import { MyEvents } from "../components/MyEvents";
import { EditProfile } from "../components/editProfile.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Mail, CalendarDays, Plus, ArrowRight, ArrowDownLeft, ArrowUpRight, Camera } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { SendRequestButton } from "../../friends/components/SendRequestButton";
import { RemoveFriendButton } from "../../friends/components/RemoveFriendButton";
import { friendshipWith } from "../../friends/services/friendshipService";

export function OrganizerProfile({ isOwner = true }) {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [profileInfo, setProfile] = useState({});
    const [bookings, setBookings] = useState([]);
    const [friendship, setFriendship] = useState(undefined);

    const canAddFriend = Boolean(
        !isOwner &&
        id &&
        currentUser?.id &&
        currentUser.id !== id &&
        (currentUser.role === "ORGANIZER" || currentUser.role === "PROVIDER")
    );

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = isOwner
                    ? await getProfile()
                    : await getProfile(id);

                setProfile(profile);
            } catch (error) {
                console.error("Failed to load profile:", error);
            }
        };

        const loadBookings = async () => {
            if (!isOwner) return;

            try {
                const result = await getBookings();
                setBookings(result.bookings || []);
            } catch (error) {
                console.error("Failed to load bookings:", error);
                setBookings([]);
            }
        };

        loadProfile();
        loadBookings();
    }, [id, isOwner]);

    useEffect(() => {
        if (!canAddFriend) {
            setFriendship(undefined);
            return;
        }

        friendshipWith(id)
            .then(setFriendship)
            .catch(() => setFriendship(null));
    }, [id, canAddFriend]);

    async function handleAvatarChange(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPEG, PNG or WebP image.");
            event.target.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            alert("The image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }
        setImageLoading(true);
        try {
            const result = await uploadAvatar(file);

            setProfile(previous => ({
                ...previous,
                avatarUrl: result.avatarUrl
            }));
        } catch (error) {
            alert(error.message);
        } finally {
            setImageLoading(false);
            event.target.value = "";
        }
    }
    async function handleCoverChange(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPEG, PNG or WebP image.");
            event.target.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            alert("The image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }
        setImageLoading(true);
        try {
            const result = await uploadCover(file);
            setProfile(previous => ({
                ...previous,
                coverImageUrl: result.coverImageUrl
            }));
        } catch (error) {
            alert(error.message);
        } finally {
            setImageLoading(false);
            event.target.value = "";
        }
    }

    const recentRequests = [...bookings].sort((a, b) => new Date(b.createdAt) - 
                            new Date(a.createdAt)).slice(0, 3);

    return (
        <div className="min-h-screen w-full bg-[#f2e9e6] text-[#1f1b3a]">
            <main className="!block min-h-screen w-full px-4 py-8 sm:px-8">
                <div className="mx-auto max-w-6xl">
                    {/* Cover photo */}
                    <section>
                        <div className="relative h-44 w-full overflow-hidden rounded-2xl border-[3px] border-white bg-[#ece6df] sm:h-64">
                            {profileInfo.coverImageUrl && (
                                <img
                                    src={profileInfo.coverImageUrl}
                                    alt="Organizer cover"
                                    className="h-full w-full object-cover"
                                />
                            )}
                            {isOwner && (
                                <>
                                    <input
                                        ref={coverInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={handleCoverChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => coverInputRef.current?.click()}
                                        disabled={imageLoading}
                                        className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-[#1f1b3a] shadow-sm transition hover:bg-white disabled:opacity-50"
                                        title="Edit cover photo"
                                    >
                                        <Camera size={15} />
                                        Edit cover
                                    </button>
                                </>
                            )}
                        </div>
                        {/* Profile information row */}
                        <div className="flex flex-col gap-4 border-b border-[#dfd0ca] px-2 pb-6 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex min-w-0 items-end gap-4 sm:gap-5">
                                {/* Avatar */}
                                <div className="relative -mt-12 size-[104px] shrink-0 sm:-mt-16 sm:size-[130px]">
                                    {profileInfo.avatarUrl ? (
                                        <img
                                            src={profileInfo.avatarUrl}
                                            alt={profileInfo.name || "Organizer"}
                                            className="size-full rounded-2xl border-4 border-white bg-white object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="grid size-full place-items-center rounded-2xl border-4 border-white bg-[#ece6df] text-2xl text-muted-foreground shadow-sm">
                                            {profileInfo.name?.slice(0, 2).toUpperCase() || "OR"}
                                        </div>
                                    )}
                                    {isOwner && (
                                        <>
                                            <input
                                                ref={avatarInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={handleAvatarChange}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => avatarInputRef.current?.click()}
                                                disabled={imageLoading}
                                                className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border border-[#e7d9cc] bg-white text-[#1f1b3a] shadow-sm transition hover:bg-[#f9f1ed] disabled:opacity-50"
                                                title="Edit profile picture"
                                            >
                                                <Camera size={14} />
                                            </button>
                                        </>
                                    )}
                                </div>
                                {/* Name and location */}
                                <div className="min-w-0 pb-1">
                                    <h1 className="truncate font-serif text-3xl font-semibold text-[#1f1b3a] sm:text-4xl">
                                        {profileInfo.name || "Organizer"}
                                    </h1>
                                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground sm:text-base">
                                        <MapPin size={16} />
                                        {profileInfo.location || "Not provided"}
                                    </p>
                                    <Badge className="mt-2 gap-1 bg-[#5D1C34] text-xs">
                                        <CalendarDays size={12} />
                                        Event Organizer
                                    </Badge>
                                </div>
                            </div>
                            {/* Profile actions */}
                            <div className="flex flex-wrap items-center gap-3 sm:pb-1">
                                {isOwner && (
                                    <Button
                                        onClick={() => setEditOpen(true)}
                                        variant="outline"
                                        className="border-[#d9c5bd] bg-white text-[#1f1b3a] hover:bg-[#f9f1ed]"
                                    >
                                        <Pencil size={15} />
                                        Edit profile
                                    </Button>
                                )}
                                {canAddFriend && friendship !== undefined && (
                                    <div className="flex flex-wrap gap-2">
                                        {friendship?.status === "ACCEPTED" ? (
                                            <RemoveFriendButton
                                                userId={id}
                                                name={profileInfo.name || "this organizer"}
                                                onRemoved={() => setFriendship(null)}
                                            />
                                        ) : (
                                            <SendRequestButton receiverId={id} />
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                    {/* About */}
                    <section className="border-b border-[#dfd0ca] px-2 py-8">
                        <h2 className="font-serif text-2xl font-semibold text-[#1f1b3a] sm:text-3xl">
                            About me
                        </h2>
                        <p className="mt-3 text-base leading-7 text-muted-foreground">
                            {profileInfo.description ||
                                "Tell others a little about yourself and the events you organize."}
                        </p>
                    </section>
                    {/* My Events */}
                    <section className="border-b border-[#dfd0ca] px-2 py-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="font-serif text-2xl font-semibold text-[#1f1b3a] sm:text-3xl">
                                    My Events
                                </h2>
                                <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                                    Manage your events and track their progress.
                                </p>
                            </div>
                            {isOwner && (
                                <Button
                                    onClick={() => navigate("/create-event")}
                                    className="bg-[#5D1C34] hover:bg-[#4a1629]"
                                >
                                    <Plus size={16} />
                                    Create Event
                                </Button>
                            )}
                        </div>

                        <div className="mt-6">
                            <MyEvents
                                compact={true}
                                organizerId={isOwner ? undefined : id}
                                isOwner={isOwner}
                            />
                        </div>
                    </section>
                    {/* Recent Requests */}
                    {isOwner && (
                        <section className="px-2 py-8">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="font-serif text-2xl font-semibold text-[#1f1b3a] sm:text-3xl">
                                        Recent Requests
                                    </h2>
                                    <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                                        The latest booking requests for your events.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/bookings")}
                                    className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline"
                                >
                                    View All Requests
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                            {recentRequests.length === 0 ? (
                                <div className="mt-6 grid min-h-32 place-items-center rounded-xl border border-dashed border-[#d9c5bd] text-center text-sm text-muted-foreground">
                                    <div>
                                        <Mail size={24} className="mx-auto mb-2 text-[#5D1C34]" />
                                        No booking requests yet.
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-6 space-y-3">
                                    {recentRequests.map((request) => (
                                        <div
                                            key={request.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e7d9cc] bg-white/60 p-4"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {request.eventTitle || "Unknown Event"}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {request.serviceName || "Unknown Service"}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                {request.direction === "INCOMING" ? (
                                                    <ArrowDownLeft size={14} className="text-[#5D1C34]" />
                                                ) : (
                                                    <ArrowUpRight size={14} className="text-[#5D1C34]" />
                                                )}
                                                {request.direction === "INCOMING" ? "Incoming" : "Outgoing"}
                                                {" · "}
                                                {request.createdAt
                                                    ? new Date(request.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })
                                                    : "Date unavailable"}
                                            </div>
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    request.status === "ACCEPTED" || request.status === "COMPLETED"
                                                        ? "bg-green-100 text-green-700"
                                                        : request.status === "PENDING"
                                                            ? "bg-amber-100 text-amber-700"
                                                            : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {request.status}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => navigate("/bookings")}
                                                className="rounded-lg border border-[#e7d9cc] px-3 py-1.5 text-sm transition hover:bg-white"
                                            >
                                                View details
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}
                    {/* Edit Profile Dialog */}
                    {isOwner && (
                        <EditProfile
                            open={editOpen}
                            onClose={() => setEditOpen(false)}
                            profileInfo={profileInfo}
                            onSaved={(updatedProfile) => {
                                setProfile(previous => ({
                                    ...previous,
                                    ...updatedProfile
                                }));
                                setEditOpen(false);
                            }}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}
