import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Card, CardContent } from "../../../components/ui/card";

function getInitials(name = "") {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function FriendCard({ friend }) {
    return (
        <Card>
            <CardContent className="flex items-center gap-3 p-4">
                <Avatar>
                    <AvatarFallback>{getInitials(friend.name)}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{friend.name}</span>
                    <span className="truncate text-sm text-muted-foreground">{friend.email}</span>
                </div>
            </CardContent>
        </Card>
    );
}
export function FriendsList({ friends }) {
    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {friends.map((friend) => (
                <FriendCard key={friend.id} friend={friend} />
            ))}
        </div>
    );
}