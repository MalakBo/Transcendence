import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { getInitials } from "./PageLayout";
//presence 
import PresenceDot from "../../presence/components/PresenceDot";
import { useAuth } from "../../../context/AuthContext";
import { providerByUserId } from "../services/friendshipService";
import { openConversation } from "../../chat/services/chatApi";

function FriendCard({ friend })
{
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const { id, name, email, avatarUrl } = friend;

    async function openProfile()
    {
        // organizer's friends are providers
        if (currentUser?.role !== "ORGANIZER")
            return; // no organizer profile page yet

        try {
            const provider = await providerByUserId(id);
            navigate(`/providers/${provider.id}`);
        } catch {
            console.error("This user has no provider profile yet.");
        }
    }

    async function openChat(event)
    {
        event.stopPropagation(); // so the card doesn't also open the profile
        try {
            const conversation = await openConversation(id);
            navigate(`/chat/${conversation.id}`);
        } catch (e) {
            console.error("Could not open conversation:", e.message);
        }
    }

    function handleKeyDown(event)
    {
        if (event.key === "Enter" && event.target === event.currentTarget)
            openProfile();
    }

    return (
        <Card
            role="link"
            tabIndex={0}
            className="w-full cursor-pointer transition-colors hover:bg-muted/50"
            onClick={openProfile}
            onKeyDown={handleKeyDown}
        >
            <CardContent className="flex items-center gap-3 p-4">
                {/* PRESENCE status added */}
                <div className="relative">
                    <Avatar>
                        <AvatarImage src={avatarUrl} alt={name} />
                        <AvatarFallback>{getInitials(name)}</AvatarFallback>
                    </Avatar>
                    <span className="absolute bottom-0 right-0 flex rounded-full ring-2 ring-background">
                        <PresenceDot userId={id} />
                    </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{name}</span>
                    <span className="truncate text-sm text-muted-foreground">{email}</span>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open conversation"
                    title="Open conversation"
                    onClick={openChat}
                >
                    <MessageCircle className="size-5" />
                </Button>
            </CardContent>
        </Card>
    );
}

export function FriendsList({ friends })
{
    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
            {friends.map((friend) => (
                <FriendCard key={friend.id} friend={friend} />
            ))}
        </div>
    );
}