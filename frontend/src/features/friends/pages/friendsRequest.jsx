import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, X, Users } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { userRequests, acceptRequest, declineRequest, providerByUserId } from "../services/friendshipService";
import { Page, getInitials } from "../components/PageLayout";
import { useAuth } from "../../../context/AuthContext";

function RequestCard({ request, onAccept, onDecline, busy })
{
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const { id, name, email, avatarUrl } = request.sender;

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
        <Card
            role="link"
            tabIndex={0}
            className="w-full cursor-pointer transition-colors hover:bg-muted/50"
            onClick={openProfile}
            onKeyDown={handleKeyDown}
        >
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar>
                        <AvatarImage src={avatarUrl} alt={name} />
                        <AvatarFallback>{getInitials(name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{name}</span>
                        <span className="truncate text-sm text-muted-foreground">{email}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" disabled={busy} onClick={withoutOpening(onAccept)}>
                        <Check />
                        Confirm
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={withoutOpening(onDecline)}>
                        <X />
                        Cancel
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function BackToFriendsLink()
{
    return (
        <Button asChild variant="outline" size="sm">
            <Link to="/friends">
                <Users />
                Back to friends
            </Link>
        </Button>
    );
}

function Message({ children, className = "text-muted-foreground" })
{
    return <p className={`text-center ${className}`}>{children}</p>;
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
        if (loading) return <Message>Loading...</Message>;
        if (error) return <Message className="text-destructive">{error}</Message>;
        if (requests.length === 0) return <Message>No pending requests.</Message>;
        return (
            <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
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

    return (
        <Page title="Friend requests" action={<BackToFriendsLink />}>
            {actionError && <p className="mb-3 text-center text-sm text-destructive">{actionError}</p>}
            {renderContent()}
        </Page>
    );
}