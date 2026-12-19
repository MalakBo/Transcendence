import { useState, useEffect } from "react";
import { Check, X } from "lucide-react";

import { friendshipWith, acceptRequest, declineRequest } from "../services/friendshipService";
import { SendRequestButton } from "./SendRequestButton";
import { RemoveFriendButton } from "./RemoveFriendButton";
import { usePresence } from "@/features/presence/context/PresenceContext";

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
            await onDone();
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
        <div className="em-friend-actions" title={error ?? undefined}>
            <button
                className={`em-button em-button-${error ? "danger" : "primary"} em-button-sm`}
                disabled={busy}
                onClick={() => run(acceptRequest, onAccepted)}
            >
                <Check />
                Accept
            </button>
            <button
                className="em-button em-button-white em-button-sm"
                disabled={busy}
                onClick={() => run(declineRequest, onDeclined)}
            >
                <X />
                Decline
            </button>
        </div>
    );
}

export function FriendAction({ userId })
{
    const [friendship, setFriendship] = useState(undefined);
    const [error, setError] = useState(null);
    const { refreshPresence } = usePresence();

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
        return <span className="em-friend-meta" style={{ color: "var(--danger)" }}>{error}</span>;
    if (friendship === undefined)
        return <span className="em-friend-meta">Loading...</span>;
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
            <button className="em-button em-button-white em-button-sm" disabled>
                Request sent
            </button>
        );
    return (
        <ReceivedRequestButtons
            friendshipId={friendship.id}
            onAccepted={async () => {
                setFriendship({ ...friendship, status: "ACCEPTED" });
                await refreshPresence();
            }}
            onDeclined={() => setFriendship(null)}
        />
    );
}