import { User } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Card, CardContent } from "../../../components/ui/card";
import { IconLink, getInitials } from "./PageLayout";

function FriendCard({ friend })
{
    const { id, name, email, avatarUrl } = friend;

    return (
        <Card className="w-full sm:w-80">
            <CardContent className="flex items-center gap-3 p-4">
                <Avatar>
                    <AvatarImage src={avatarUrl} alt={name} />
                    <AvatarFallback>{getInitials(name)}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{name}</span>
                    <span className="truncate text-sm text-muted-foreground">{email}</span>
                </div>
                <IconLink to={`/profile/${id}`} label="View profile" icon={User} />
            </CardContent>
        </Card>
    );
}

export function FriendsList({ friends })
{
    return (
        <div className="flex flex-wrap justify-center gap-3">
            {friends.map((friend) => (
                <FriendCard key={friend.id} friend={friend} />
            ))}
        </div>
    );
}