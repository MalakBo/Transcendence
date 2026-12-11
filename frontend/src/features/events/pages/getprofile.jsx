import { useState, useEffect } from "react";
import { getProfile } from "../services/eventService.js";
import { useNavigate, useParams } from "react-router-dom";

import { MyEvents } from "../components/MyEvents";
import { EditProfile } from "../components/editProfile.jsx";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Mail, Phone, CalendarDays, Plus, ArrowRight, ArrowUpRight } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { SendRequestButton } from "../../friends/components/SendRequestButton";
import { RemoveFriendButton } from "../../friends/components/RemoveFriendButton";
import { friendshipWith } from "../../friends/services/friendshipService";


export function OrganizerProfile({ isOwner = true }) {
    const navigate = useNavigate();
    const { id } = useParams();
    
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

    // friend button: only when looking at someone else's profile
    const { user: currentUser } = useAuth();
    const [friendship, setFriendship] = useState(undefined);

    const canAddFriend = Boolean(
        !isOwner &&
        id &&
        currentUser?.id &&
        currentUser.id !== id &&
        (currentUser.role === "ORGANIZER" || currentUser.role === "PROVIDER")
    );

    useEffect(() => {
        if (!canAddFriend) return;
        friendshipWith(id)
            .then(setFriendship)
            .catch(() => setFriendship(null));
    }, [id, canAddFriend]);

   return (
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="!block min-h-screen w-full px-5 py-10 sm:px-8">
                <div className="w-full max-w-none">
                   <section>
                    {/* Cover */}
                    <div className="h-48 overflow-hidden rounded-2xl sm:h-64">
                        <img
                        src={profileInfo.coverImageUrl}
                        alt="Wedding decoration"
                        className="h-full w-full object-cover"
                        />
                    </div>
                    {/* ONE card: header row + about/contact row */}
                    <div className="relative -mt-10 rounded-2xl bg-white shadow-sm">
                        {/* Row 1: avatar, name, button */}
                        <div className="flex flex-col gap-4 px-6 sm:flex-row sm:items-end">
                        {profileInfo.avatarUrl ? (
                            <img
                            src={profileInfo.avatarUrl}
                            alt={profileInfo.name}
                            className="-mt-16 size-32 shrink-0 rounded-2xl border-4 border-white object-cover shadow"
                            />
                        ) : (
                            <div className="-mt-16 grid size-32 shrink-0 place-items-center rounded-2xl border-4 border-white bg-[#ece6df] text-lg text-muted-foreground shadow">
                            {profileInfo.name?.slice(0, 2).toUpperCase() || "OR"}
                            </div>
                        )}
                        <div className="flex-1">
                            <h1 className="font-serif text-2xl font-semibold">
                            {profileInfo.name || "Organizer"}
                            </h1>
                            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin size={15} /> {profileInfo.location}
                            </p>
                            <Badge className="bg-[#5D1C34] mt-2 gap-1">
                            <CalendarDays size={12} /> Event Organizer
                            </Badge>
                        </div>
                        {isOwner && (
                            <Button onClick={() => setEditOpen(true)} className="bg-[#5D1C34] hover:bg-[#4a1629]">
                                <Pencil size={16} /> Edit Profile
                            </Button>
                        )}
                        {canAddFriend && friendship !== undefined && (
                            <div className="flex flex-wrap gap-2 sm:pb-1">
                                {friendship?.status === "ACCEPTED" ? (
                                    <RemoveFriendButton
                                        userId={id}
                                        name={profileInfo.name || "this organizer"}
                                        onRemoved={() => setFriendship(null)}/>
                                ) : (
                                    <SendRequestButton receiverId={id} />
                                )}
                            </div>
                        )}
                        </div>
                        {/* Row 2: About | line | Contact */}
                        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_auto_1fr]">
                        <div>
                            <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-lg font-semibold">
                            About Me
                            </h2>
                            <p className="mt-3 pl-4 text-sm leading-6 text-muted-foreground">
                            {profileInfo.description ||
                                "Tell others a little about yourself and the events you organize."}
                            </p>
                        </div>
                        {/* The line */}
                        <div className="hidden w-px self-stretch bg-[#e7d9cc] lg:block" />
                        <div>
                            <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-lg font-semibold">
                            Contact Information
                            </h2>
                            <div className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                            <p className="flex items-center gap-3"><Mail size={16} className="text-[#5D1C34]"/> {profileInfo.email || "Not provided"}</p>
                            <p className="flex items-center gap-3"><Phone size={16} className="text-[#5D1C34]"/> {profileInfo.phone || "Not provided"}</p>
                            <p className="flex items-center gap-3"><MapPin size={16} className="text-[#5D1C34]"/> {profileInfo.location || "Not provided"}</p>
                            </div>
                        </div>
                        </div>
                    </div>
                    </section>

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
                                <Button onClick={() => navigate("/create-event")} className="bg-[#5D1C34] hover:bg-[#4a1629]">
                                    <Plus size={16} /> Create Event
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
                            View All Requests <ArrowRight size={16} />
                            </button>
                        </div>
                        {/* Body: empty for now */}
                        <div className="mt-4 grid min-h-32 place-items-center rounded-xl border border-dashed border-[#e7d9cc] text-sm text-muted-foreground">
                            No requests yet.
                        </div>
                    </section>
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