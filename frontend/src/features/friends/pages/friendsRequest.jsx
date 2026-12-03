import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, User, Users } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { userRequests, acceptRequest } from "../services/friendshipService";
import { Page, IconLink, getInitials } from "../components/PageLayout";

function RequestCard({ request, onAccept, busy })
{
    const { id, name, email, avatarUrl } = request.sender;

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
                <div className="flex items-center">
                    <IconLink to={`/profile/${id}`} label="View profile" icon={User} />
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Accept request"
                        title="Accept request"
                        disabled={busy}
                        onClick={() => onAccept(request.id)}
                    >
                        <Check className="size-5" />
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

    async function handleAccept(friendshipId)
    {
        setBusyId(friendshipId);
        setActionError(null);
        try
        {
            await acceptRequest(friendshipId);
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

    function renderContent()
    {
        if (loading) return <Message>Loading...</Message>;
        if (error) return <Message className="text-destructive">{error}</Message>;
        if (requests.length === 0) return <Message>No pending requests.</Message>;
        return (
            <div className="flex flex-wrap justify-center gap-3">
                {requests.map((request) => (
                    <RequestCard
                        key={request.id}
                        request={request}
                        onAccept={handleAccept}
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