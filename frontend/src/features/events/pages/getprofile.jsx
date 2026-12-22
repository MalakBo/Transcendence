import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { uploadAvatar, uploadCover, deleteAvatar, deleteCover } from "../services/avatarService.js";
import { getProfile } from "../services/eventService.js";
import { MyEvents } from "../components/MyEvents";
import { EditProfile } from "../components/editProfile.jsx";
import { Button } from "@/components/ui/button";
import { Pencil, Plus, Camera, ImagePlus, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SendRequestButton } from "../../friends/components/SendRequestButton";
import { RemoveFriendButton } from "../../friends/components/RemoveFriendButton";
import { friendshipWith } from "../../friends/services/friendshipService";
import { getBookings } from "../../bookings/services/bookingServices.js";
import ProviderInsights from "../../analytics/components/ProviderInsights";

export function OrganizerProfile({ isOwner = true }) {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [profileInfo, setProfile] = useState({});
    const [friendship, setFriendship] = useState(undefined);
    const [bookings, setBookings] = useState([]);
    const [insightsLoading, setInsightsLoading] = useState(true);
    const [insightsError, setInsightsError] = useState("");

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
                const profile = isOwner ? await getProfile() : await getProfile(id);
                setProfile(profile);
            } catch (error) {
                console.error("Failed to load profile:", error);
            }
        };
        loadProfile();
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
    useEffect(() => {
        if (!isOwner) return;
        const loadBookings = async () => {
            try {
                const response = await getBookings();
                setBookings(response.bookings || []);
            } catch (error) {
                setInsightsError(error.message || "Failed to load insights.");
            } finally {
                setInsightsLoading(false);
            }
        };
        loadBookings();
    }, [isOwner]);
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

    async function handleAvatarDelete() {
        setImageLoading(true);
        try {
            await deleteAvatar();
            setProfile(previous => ({
                ...previous,
                avatarUrl: null
            }));
        } catch (error) {
            alert(error.message);
        } finally {
            setImageLoading(false);
        }
    }

    async function handleCoverDelete() {
        setImageLoading(true);
        try {
            await deleteCover();
            setProfile(previous => ({
                ...previous,
                coverImageUrl: null
            }));
        } catch (error) {
            alert(error.message);
        } finally {
            setImageLoading(false);
        }
    }

   return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <main className="provider-page !block min-h-screen bg-background w-full px-4 py-6 sm:px-8 sm:py-8">
                <div className="mx-auto max-w-6xl">
                    <section>
                        <div className="relative h-48 overflow-hidden rounded-2xl border border-border bg-surface sm:h-64 lg:h-72">
                            {profileInfo.coverImageUrl ? (
                                <img
                                    src={profileInfo.coverImageUrl}
                                    alt="Organizer cover"
                                    className="h-full w-full object-cover" /> )
                                    : ( <div className="flex h-full flex-col items-center justify-center gap-3 text-[#82777b]">
                                    <ImagePlus className="size-9 stroke-[1.25]" />
                                    <span className="text-sm">
                                        No cover photo
                                    </span>
                                </div> )}

                            {isOwner && profileInfo.coverImageUrl && (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="destructive"
                                    aria-label="Delete cover image"
                                    onClick={handleCoverDelete}
                                    disabled={imageLoading}
                                    className="absolute right-4 top-4 rounded-full shadow-sm" >
                                    <X className="size-4" />
                                </Button>
                            )}

                            {isOwner && ( <>
                                    <input
                                        ref={coverInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={handleCoverChange} />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => coverInputRef.current?.click()}
                                        disabled={imageLoading}
                                        className="absolute bottom-4 right-4 border-white/70 bg-white/95 text-primary shadow-sm hover:bg-white" >
                                        <Camera className="size-4" />
                                        Edit cover
                                    </Button>
                                </>
                            )}
                        </div>

                        <div className="flex flex-wrap items-end gap-x-5 gap-y-4 border-b border-border px-3 pb-6 sm:px-5">
                            <div className="relative -mt-10 shrink-0 sm:-mt-12">
                                <div className="flex size-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-primary shadow-sm sm:size-32">
                                    {profileInfo.avatarUrl ? (
                                        <img
                                            src={profileInfo.avatarUrl}
                                            alt={profileInfo.name || "Organizer"}
                                            className="h-full w-full object-cover" /> )
                                            : ( <span className="text-3xl font-semibold text-primary-foreground sm:text-4xl">
                                            {profileInfo.name?.slice(0, 2).toUpperCase() || "OR"}
                                        </span>
                                    )}
                                </div>

                                {isOwner && profileInfo.avatarUrl && (
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="destructive"
                                        aria-label="Delete profile picture"
                                        onClick={handleAvatarDelete}
                                        disabled={imageLoading}
                                        className="absolute -right-2 -top-2 z-10 rounded-full shadow-sm" >
                                        <X className="size-4" />
                                    </Button>
                                )}

                                {isOwner && ( <>
                                        <input
                                            ref={avatarInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={handleAvatarChange} />
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="outline"
                                            aria-label="Edit profile picture"
                                            onClick={() => avatarInputRef.current?.click()}
                                            disabled={imageLoading}
                                            className="absolute -bottom-1 -right-1 rounded-full border-border bg-white text-primary shadow-sm hover:bg-surface-hover" >
                                            <Camera className="size-4" />
                                        </Button>
                                    </>
                                )}
                            </div>

                            <div className="min-w-0 flex-1 pb-1 pt-3">
                                <h1 className="provider-display break-words">
                                    {profileInfo.name || "Organizer"}
                                </h1>
                            </div>

                            <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:pb-1">
                                {isOwner && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setEditOpen(true)}
                                        className="border-border bg-surface text-foreground hover:bg-surface-hover" >
                                        <Pencil className="size-4" />
                                        Edit profile
                                    </Button>
                                )}

                                {canAddFriend && friendship !== undefined && (
                                    <div className="flex flex-wrap gap-2">
                                        {friendship?.status === "ACCEPTED" ? (
                                            <RemoveFriendButton
                                                userId={id}
                                                name={profileInfo.name || "this organizer"}
                                                onRemoved={() => setFriendship(null)} /> )
                                                : ( <SendRequestButton receiverId={id} friendship={friendship} />
                                        )}
                                    </div> )}
                            </div>
                        </div>
                    </section>

                    <section className="border-t border-[#e6e0e2] pt-6">
                        <h2 className="provider-display !text-2xl sm:!text-3xl">
                            About me
                        </h2>
                        <p className="mt-3 max-w-4xl whitespace-pre-line break-words text-sm leading-7 text-neutral-600 sm:text-base">
                            {profileInfo.description ||
                                "Tell others a little about yourself and the events you organize."}
                        </p>
                    </section>

                    <section className="border-b border-border px-3 py-8 sm:px-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="provider-display !text-2xl sm:!text-3xl">
                                    My Events
                                </h2>
                                <p className="mt-2 text-sm text-neutral-600">
                                    Manage your events and track their progress.
                                </p>
                            </div>

                            {isOwner && (
                                <Button
                                    type="button"
                                    onClick={() => navigate("/create-event")}
                                    className="bg-primary text-primary-foreground hover:bg-primary-hover" >
                                    <Plus className="size-4" />
                                    Create Event
                                </Button> )}
                        </div>

                        <div className="mt-6">
                            <MyEvents
                                compact={true}
                                organizerId={isOwner ? undefined : id}
                                isOwner={isOwner} />
                        </div>
                    </section>
                    {isOwner && (
                        <section className="px-3 py-8 sm:px-5">
                            {insightsLoading && (
                                <p className="text-sm text-neutral-500">Loading insights...</p>
                            )}
                            {insightsError && (
                                <p className="text-sm text-red-700">{insightsError}</p>
                            )}
                            {!insightsLoading && !insightsError && (
                                <ProviderInsights bookings={bookings} />
                            )}
                        </section>
                    )}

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
                            }} />
                    )}
                </div>
            </main>
        </div>
    );
}