import { useState, useEffect, useRef } from "react";
import { uploadAvatar, uploadCover } from "../services/avatarService.js";
import { getProfile } from "../services/eventService.js";
import { useNavigate, useParams } from "react-router-dom";
import { MyEvents } from "../components/MyEvents";
import { EditProfile } from "../components/editProfile.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Mail, Phone, CalendarDays, Plus, ArrowRight, ArrowUpRight } from "lucide-react";

export function OrganizerProfile({ isOwner = true }) {
    const navigate = useNavigate();
    const { id } = useParams();
    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);

    const [coverPreview, setCoverPreview] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);

    const [editOpen, setEditOpen] = useState(false);

    const [profileInfo, setProfile] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = isOwner
                    ? await getProfile()
                    : await getProfile(id);

                setProfile(profile);
            }
            catch (error) {
                setError(error.message);
            }
            finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [id, isOwner]);

    async function handleAvatarChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPEG, PNG or WebP image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("The image must be smaller than 5 MB.");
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
            setCoverPreview(null);
        } catch (error) {
            alert(error.message);
        } finally {
            setImageLoading(false);
            event.target.value = "";
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="!block min-h-screen w-full px-5 py-10 sm:px-8">
                <div className="w-full max-w-none">
                    <section>
                        {/* Cover photo */}
                        <div className="relative h-48 overflow-hidden rounded-2xl bg-[#ece6df] sm:h-64">
                            <img
                                src={coverPreview || profileInfo.coverImageUrl}
                                alt="Wedding decoration"
                                className="h-full w-full object-cover"
                            />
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
                                        className="absolute bottom-4 right-4 z-10 flex size-10 items-center justify-center rounded-full border-2 border-white bg-[#5D1C34] text-white shadow-lg transition hover:bg-[#4a1629]"
                                        title="Edit cover photo"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                </>
                            )}
                        </div>
                        {/* Profile card */}
                        <div className="relative -mt-10 rounded-2xl bg-white shadow-sm">
                            {/* Row 1: Avatar, name, location and actions */}
                            <div className="flex flex-col gap-4 px-6 sm:flex-row sm:items-end">
                                {/* Profile Avatar */}
                                <div className="relative -mt-16 size-32 shrink-0">
                                    {profileInfo.avatarUrl ? (
                                        <img
                                            src={profileInfo.avatarUrl}
                                            alt={profileInfo.name}
                                            className="size-full rounded-2xl border-4 border-white object-cover shadow"
                                        />
                                    ) : (
                                        <div className="grid size-full place-items-center rounded-2xl border-4 border-white bg-[#ece6df] text-lg text-muted-foreground shadow">
                                            {profileInfo.name?.slice(0, 2).toUpperCase() || "OR"}
                                        </div>
                                    )}
                                    {/* Edit profile picture button */}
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
                                        </>)}
                                </div>
                                {/* Organizer information */}
                                <div className="flex-1">
                                    <h1 className="font-serif text-2xl font-semibold">
                                        {profileInfo.name || "Organizer"}
                                    </h1>
                                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                                        <MapPin size={15} />
                                        {profileInfo.location}
                                    </p>
                                    <Badge className="mt-2 gap-1 bg-[#5D1C34]">
                                        <CalendarDays size={12} />
                                        Event Organizer
                                    </Badge>
                                </div>
                                {/* Edit Profile button */}
                                {isOwner && (
                                    <Button
                                        onClick={() => setEditOpen(true)}
                                        className="bg-[#5D1C34] hover:bg-[#4a1629]"
                                    >
                                        <Pencil size={16} />
                                        Edit Profile
                                    </Button>
                                )}
                                {/* Add request friend button here */}
                            </div>
                            {/* Row 2: About | Divider | Contact */}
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
                        {/* Header row */}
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
                        {/* Tabs */}
                        <MyEvents
                            compact={true}
                            organizerId={isOwner ? undefined : id}
                            isOwner={isOwner}
                        />
                    </section>
                    {/* Recent Requests */}
                    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
                        {/* Header row */}
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-xl font-semibold">
                                    Recent Requests
                                </h2>
                                <p className="mt-1 pl-4 text-sm text-muted-foreground">
                                    The latest booking requests for your events.
                                </p>
                            </div>
                            <button className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline">
                                View All Requests
                                <ArrowRight size={16} />
                            </button>
                        </div>
                        {/* Body */}
                        <div className="mt-4 grid min-h-32 place-items-center rounded-xl border border-dashed border-[#e7d9cc] text-sm text-muted-foreground">
                            No requests yet.
                        </div>
                    </section>

                    {/* Edit Profile Dialog */}
                    {isOwner && (
                        <EditProfile
                            open={editOpen}
                            onClose={() => setEditOpen(false)}
                            profileInfo={profileInfo}
                            onSaved={(updatedProfile) => {
                                setProfile((previous) => ({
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