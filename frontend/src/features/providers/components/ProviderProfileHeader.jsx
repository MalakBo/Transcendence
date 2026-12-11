import { useEffect, useState } from "react";
import { Camera, ImagePlus, MapPin, Globe, BadgeCheck, Pencil, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/services/api";
import { FriendAction } from "../../friends/components/FriendAction";
import { SendRequestButton } from "../../friends/components/SendRequestButton";
import { RemoveFriendButton } from "../../friends/components/RemoveFriendButton";
import { friendshipWith } from "../../friends/services/friendshipService";

export default function ProviderProfileHeader({ provider, currentUser, isOwner = false, onEditProfile, onEditLogo, onEditCover }) {
    const [friendship, setFriendship] = useState(undefined);
    useEffect(() => {
        if (!provider?.userId) return;
        friendshipWith(provider.userId)
            .then(setFriendship)
            .catch(() => setFriendship(null));
    }, [provider?.userId]);

    if (!provider) {
        return null;
    }
    const initials = provider.businessName
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("") || "P";

    const canAddFriend = Boolean(
        currentUser?.id &&
        provider.userId &&
        currentUser.id !== provider.userId &&
        (
            currentUser.role === "ORGANIZER" ||
            currentUser.role === "PROVIDER"
        )
    );

    return (
        <section>
            <div className="relative h-48 overflow-hidden rounded-2xl border border-[#e8e3e4] bg-[#faf8f8] sm:h-64 lg:h-72">
                {provider.coverUrl ? (
                    <img
                        src={getImageUrl(provider.coverUrl)}
                        alt={`${provider.businessName} cover`}
                        className="h-full w-full object-cover"/>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-[#82777b]">
                        <ImagePlus className="size-9 stroke-[1.25]" />
                        <span className="text-sm">
                            No cover photo
                        </span>
                    </div>
                )}

                {isOwner && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onEditCover}
                        className="absolute bottom-4 right-4 border-white/70 bg-white/95 text-[#65152d] shadow-sm hover:bg-white">
                        <Camera className="size-4" />
                        Edit cover
                    </Button>
                )}

            </div>
            <div className="relative flex flex-wrap items-end gap-x-5 gap-y-4 px-3 sm:px-5">
                <div className="relative -mt-10 shrink-0 sm:-mt-12">

                    <div className="flex size-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#65152d] shadow-sm sm:size-32">

                        {provider.logoUrl ? (
                            <img
                                src={getImageUrl(provider.logoUrl)}
                                alt={`${provider.businessName} logo`}
                                className="h-full w-full object-cover"/>
                        ) : (
                            <span className="font-serif text-3xl text-white sm:text-4xl">
                                {initials}
                            </span>
                        )}
                    </div>

                    {isOwner && (
                        <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            aria-label="Edit business logo"
                            onClick={onEditLogo}
                            className="provider-secondary absolute -bottom-1 -right-1 rounded-full shadow-sm">
                            <Camera className="size-4" />
                        </Button>
                    )}
                </div>
                <div className="min-w-0 flex-1 pt-3">

                    <div className="flex flex-wrap items-center gap-2">

                        <h1 className="provider-display break-words !text-3xl sm:!text-4xl">
                            {provider.businessName}
                        </h1>

                        {provider.verified && (
                            <BadgeCheck
                                className="size-5 shrink-0 text-[#65152d]"
                                aria-label="Verified provider"/>
                        )}

                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#6d6366]">

                        {provider.location && (
                            <span className="inline-flex items-center gap-2">

                                <MapPin className="size-4" />

                                {provider.location}

                            </span>
                        )}

                        {provider.websiteUrl && (
                            <a
                                href={provider.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 hover:!text-[#65152d]">
                                <Globe className="size-4" />
                                Visit website
                                <ArrowUpRight className="size-3" />
                            </a>
                        )}

                    </div>

                </div>
                {isOwner && (
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:pb-1">

                        <Button
                            type="button"
                            variant="outline"
                            className="provider-secondary"
                            onClick={onEditProfile}>
                            <Pencil className="size-4" />
                            Edit profile
                        </Button>
                        <Button
                            type="button"
                            className="provider-primary"
                            onClick={onEditLogo}>
                            <Camera className="size-4" />
                            Edit logo
                        </Button>

                    </div>
                )}
                {/* {canAddFriend && (
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:pb-1">

                        <FriendAction
                            key={provider.userId}
                            userId={provider.userId}/>

                    </div>
                )} */}
                {canAddFriend && friendship !== undefined && (
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:pb-1">
                        {friendship?.status === "ACCEPTED" ? (
                            <RemoveFriendButton
                                userId={provider.userId}
                                name={provider.businessName}
                                onRemoved={() => setFriendship(null)}/>
                        ) : (
                            <SendRequestButton receiverId={provider.userId} />
                        )}
                    </div>
                )}

            </div>

        </section>
    );
}
