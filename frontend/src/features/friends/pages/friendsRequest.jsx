import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, Inbox } from "lucide-react";

import { userRequests, acceptRequest, declineRequest, providerByUserId } from "../services/friendshipService";
import { Page, FriendAvatar, EmptyState, LoadingList, ErrorMessage } from "../components/PageLayout";
import { useAuth } from "../../../context/AuthContext";

function sentDate(createdAt)
{
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime()))
        return "Wants to be your friend";
    return `Sent ${date.toLocaleDateString(undefined, { day: "numeric", month: "short" })}`;
}

function RequestCard({ request, onAccept, onDecline, busy })
{
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const sender = request.sender;
    const isProvider = currentUser?.role === "PROVIDER";

    async function openProfile()
    {
        if (isProvider) {
            navigate(`/organizer/${sender.id}`);
            return;
        }
        try {
            const provider = await providerByUserId(sender.id);
            navigate(`/providers/${provider.id}`);
        } catch {
            console.error("This user has no provider profile yet.");
        }
    }

    function handleKeyDown(event)
    {
        if (event.key === "Enter" && event.target === event.currentTarget)
            openProfile();
    }

    function withoutOpening(action)
    {
        return (event) =>
        {
            event.stopPropagation();
            action(request.id);
        };
    }

    return (
        <div
            className="em-friend-card request clickable"
            role="link"
            tabIndex={0}
            onClick={openProfile}
            onKeyDown={handleKeyDown}
        >
            <FriendAvatar user={sender} />
            <div className="em-friend-info">
                <span className="em-friend-name">{sender.name}</span>
                <span className="em-friend-meta">{sentDate(request.createdAt)}</span>
            </div>
            <div className="em-friend-actions">
                <button
                    className="em-button em-button-primary em-button-sm"
                    disabled={busy}
                    onClick={withoutOpening(onAccept)}
                >
                    <Check />
                    Accept
                </button>
                <button
                    className="em-button em-button-white em-button-sm"
                    disabled={busy}
                    onClick={withoutOpening(onDecline)}
                >
                    <X />
                    Decline
                </button>
            </div>
        </div>
    );
}

export function FriendRequests()
{
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        async function fetchRequests()
        {
            try
            {
                setRequests(await userRequests());
            }
            catch (e)
            {
                console.error("req error", e);
                setError(e.message);
            }
            finally
            {
                setLoading(false);
            }
        }
        fetchRequests();
    }, []);

    async function runAction(friendshipId, action)
    {
        setBusyId(friendshipId);
        setActionError(null);
        try
        {
            await action(friendshipId);
            setRequests((current) => current.filter((r) => r.id !== friendshipId));
        }
        catch (e)
        {
            setActionError(e.message);
        }
        finally
        {
            setBusyId(null);
        }
    }

    const handleAccept = (friendshipId) => runAction(friendshipId, acceptRequest);
    const handleDecline = (friendshipId) => runAction(friendshipId, declineRequest);

    function renderContent()
    {
        if (loading) return <LoadingList />;
        if (error) return <ErrorMessage>{error}</ErrorMessage>;
        if (requests.length === 0)
            return (
                <EmptyState
                    icon={Inbox}
                    title="You're all caught up"
                    text="New friend requests will show up here."
                />
            );
        return (
            <div className="em-friend-list">
                {requests.map((request) => (
                    <RequestCard
                        key={request.id}
                        request={request}
                        onAccept={handleAccept}
                        onDecline={handleDecline}
                        busy={busyId === request.id}
                    />
                ))}
            </div>
        );
    }

    const subtitle = !loading && requests.length > 0
        ? `${requests.length} waiting for your answer`
        : "People who want to connect with you";

    return (
        <Page title="Friend requests" subtitle={subtitle}>
            {actionError && <ErrorMessage>{actionError}</ErrorMessage>}
            {renderContent()}
        </Page>
    );
}
