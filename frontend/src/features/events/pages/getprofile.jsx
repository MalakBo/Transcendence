
import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { uploadAvatar, uploadCover } from "../services/avatarService.js";
import { getProfile } from "../services/eventService.js";
import { getBookings } from "../../bookings/services/bookingServices.js";
import { MyEvents } from "../components/MyEvents";
import { EditProfile } from "../components/editProfile.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Mail, Phone, CalendarDays, Plus, ArrowRight, ArrowDownLeft, ArrowUpRight } from "lucide-react";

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

    // Check whether the current user can send a friend request.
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

    // Load friendship status when viewing another user's profile.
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

    const recentRequests = [...bookings]
        .sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 3);

    return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="!block min-h-screen w-full px-5 py-10 sm:px-8">
                <div className="w-full max-w-none">

                    {/* Profile */}
                    <section>

                        {/* Cover photo */}
                        <div className="relative h-48 overflow-hidden rounded-2xl bg-[#ece6df] sm:h-64">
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
                                        className="absolute bottom-4 right-4 z-10 flex size-10 items-center justify-center rounded-full border-2 border-white bg-[#5D1C34] text-white shadow-lg transition hover:bg-[#4a1629] disabled:opacity-50"
                                        title="Edit cover photo"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Profile card */}
                        <div className="relative -mt-10 rounded-2xl bg-white shadow-sm">

                            {/* Avatar and organizer information */}
                            <div className="flex flex-col gap-4 px-6 sm:flex-row sm:items-end">

                                {/* Profile avatar */}
                                <div className="relative -mt-16 size-32 shrink-0">
                                    {profileInfo.avatarUrl ? (
                                        <img
                                            src={profileInfo.avatarUrl}
                                            alt={profileInfo.name || "Organizer"}
                                            className="size-full rounded-2xl border-4 border-white object-cover shadow"
                                        />
                                    ) : (
                                        <div className="grid size-full place-items-center rounded-2xl border-4 border-white bg-[#ece6df] text-lg text-muted-foreground shadow">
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
                                                className="absolute bottom-1 right-1 flex size-9 items-center justify-center rounded-full border-2 border-white bg-[#5D1C34] text-white shadow-lg transition hover:bg-[#4a1629] disabled:opacity-50"
                                                title="Edit profile picture"
                                            >
                                                <Pencil size={15} />
                                            </button>
                                        </>
                                    )}
                                </div>

                                {/* Organizer information */}
                                <div className="flex-1">
                                    <h1 className="font-serif text-2xl font-semibold">
                                        {profileInfo.name || "Organizer"}
                                    </h1>

                                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                                        <MapPin size={15} />
                                        {profileInfo.location || "Not provided"}
                                    </p>

                                    <Badge className="mt-2 gap-1 bg-[#5D1C34]">
                                        <CalendarDays size={12} />
                                        Event Organizer
                                    </Badge>
                                </div>

                                {/* Owner: Edit Profile */}
                                {isOwner && (
                                    <Button
                                        onClick={() => setEditOpen(true)}
                                        className="bg-[#5D1C34] hover:bg-[#4a1629]"
                                    >
                                        <Pencil size={16} />
                                        Edit Profile
                                    </Button>
                                )}

                                {/* Other users: Friendship buttons */}
                                {canAddFriend && friendship !== undefined && (
                                    <div className="flex flex-wrap gap-2 sm:pb-1">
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

                            {/* About and contact information */}
                            <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_auto_1fr]">

                                {/* About */}
                                <div>
                                    <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-lg font-semibold">
                                        About Me
                                    </h2>

                                    <p className="mt-3 pl-4 text-sm leading-6 text-muted-foreground">
                                        {profileInfo.description ||
                                            "Tell others a little about yourself and the events you organize."}
                                    </p>
                                </div>

                                {/* Divider */}
                                <div className="hidden w-px self-stretch bg-[#e7d9cc] lg:block" />

                                {/* Contact information */}
                                <div>
                                    <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-lg font-semibold">
                                        Contact Information
                                    </h2>

                                    <div className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                                        <p className="flex items-center gap-3">
                                            <Mail size={16} className="text-[#5D1C34]" />
                                            {profileInfo.email || "Not provided"}
                                        </p>

                                        <p className="flex items-center gap-3">
                                            <Phone size={16} className="text-[#5D1C34]" />
                                            {profileInfo.phone || "Not provided"}
                                        </p>

                                        <p className="flex items-center gap-3">
                                            <MapPin size={16} className="text-[#5D1C34]" />
                                            {profileInfo.location || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* My Events */}
                    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-xl font-semibold">
                                    My Events
                                </h2>

                                <p className="mt-1 pl-4 text-sm text-muted-foreground">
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

                        <MyEvents
                            compact={true}
                            organizerId={isOwner ? undefined : id}
                            isOwner={isOwner}
                        />
                    </section>

                    {/* Recent Requests */}
                    {isOwner && (
                        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-xl font-semibold">
                                        Recent Requests
                                    </h2>

                                    <p className="mt-1 pl-4 text-sm text-muted-foreground">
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
                                <div className="mt-5 grid min-h-32 place-items-center rounded-xl border border-dashed border-[#e7d9cc] text-center text-sm text-muted-foreground">
                                    <div>
                                        <Mail size={24} className="mx-auto mb-2 text-[#5D1C34]" />
                                        No booking requests yet.
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-3">
                                    {recentRequests.map((request) => (
                                        <div
                                            key={request.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#faf6f1] p-4"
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
                                                    <ArrowDownLeft
                                                        size={14}
                                                        className="text-[#5D1C34]"
                                                    />
                                                ) : (
                                                    <ArrowUpRight
                                                        size={14}
                                                        className="text-[#5D1C34]"
                                                    />
                                                )}

                                                {request.direction === "INCOMING"
                                                    ? "Incoming"
                                                    : "Outgoing"}

                                                {" · "}

                                                {request.createdAt
                                                    ? new Date(request.createdAt).toLocaleDateString(
                                                        "en-US",
                                                        { dateStyle: "medium" }
                                                    )
                                                    : "Date unavailable"}
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    request.status === "ACCEPTED" ||
                                                    request.status === "COMPLETED"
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
