import { useState, useEffect } from "react";
import { Check, X } from "lucide-react";

import { Button } from "../../../components/ui/button";
import { friendshipWith, acceptRequest, declineRequest } from "../services/friendshipService";
import { SendRequestButton } from "./SendRequestButton";
import { RemoveFriendButton } from "./RemoveFriendButton";

function otherUser(friendship, userId)
{
    return friendship.sender.id === userId ? friendship.sender : friendship.receiver;
}

function ReceivedRequestButtons({ friendshipId, onAccepted, onDeclined })
{
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    async function run(action, onDone)
    {
        setBusy(true);
        setError(null);
        try
        {
            await action(friendshipId);
            onDone();
        }
        catch (e)
        {
            setError(e.message ?? "Action failed");
        }
        finally
        {
            setBusy(false);
        }
    }

    return (
        <div className="flex gap-2" title={error ?? undefined}>
            <Button
                size="sm"
                variant={error ? "destructive" : "default"}
                disabled={busy}
                onClick={() => run(acceptRequest, onAccepted)}
            >
                <Check />
                Confirm
            </Button>
            <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => run(declineRequest, onDeclined)}
            >
                <X />
                Cancel
            </Button>
        </div>
    );
}

export function FriendAction({ userId })
{
    const [friendship, setFriendship] = useState(undefined);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function loadFriendship()
        {
            setFriendship(undefined);
            setError(null);
            try
            {
                setFriendship(await friendshipWith(userId));
            }
            catch (e)
            {
                console.error("friendship error", e);
                setError(e.message);
            }
        }
        loadFriendship();
    }, [userId]);

    if (error)
        return <span className="text-xs text-red-600">Friend button: {error}</span>;
    if (friendship === undefined)
        return <span className="text-xs text-neutral-500">Loading...</span>;
    if (friendship === null)
        return <SendRequestButton receiverId={userId} />;
    if (friendship.status === "ACCEPTED")
        return (
            <RemoveFriendButton
            userId={userId}
            name={otherUser(friendship, userId).name}
            onRemoved={() => setFriendship(null)}
            />
        );
    if (friendship.sentByMe)
        return (
            <Button variant="outline" size="sm" disabled>
                Request sent
            </Button>
        );
    return (
        <ReceivedRequestButtons
            friendshipId={friendship.id}
            onAccepted={() => setFriendship({ ...friendship, status: "ACCEPTED" })}
            onDeclined={() => setFriendship(null)}
        />
    );
}