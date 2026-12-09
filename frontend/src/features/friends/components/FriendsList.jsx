import { Link, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { getInitials } from "./PageLayout";
//presence 
import PresenceDot from "../../presence/components/PresenceDot";

function profilePath(userId)
{
    return `/profile/${userId}`;
}

function chatPath(userId)
{
    // TODO: fill the chat link here
    return "";
}

function FriendCard({ friend })
{
    const navigate = useNavigate();
    const { id, name, email, avatarUrl } = friend;

    function openProfile()
    {
        navigate(profilePath(id));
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
                    asChild
                    variant="ghost"
                    size="icon"
                    aria-label="Open conversation"
                    title="Open conversation"
                >
                    <Link to={chatPath(id)} onClick={(event) => event.stopPropagation()}>
                        <MessageCircle className="size-5" />
                    </Link>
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