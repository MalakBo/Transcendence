import { useState, useEffect } from "react";

import { userRequests, acceptRequest } from "../services/friendshipService";

function RequestItem({ request, onAccept, busy })
{
    const { name, avatarUrl } = request.sender;

    return (
        <li className="flex items-center gap-3 rounded-lg border p-3">
            {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="h-10 w-10 rounded-full object-cover" />
            ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-semibold">
                    {name.slice(0, 2).toUpperCase()}
                </div>
            )}
            <span className="flex-1">{name}</span>
            <button
                className="rounded-md border px-3 py-1 disabled:opacity-50"
                disabled={busy}
                onClick={() => onAccept(request.id)}
            >
                Accept
            </button>
        </li>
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

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <section>
            <h2 className="mb-4 text-2xl font-semibold">Friend requests</h2>
            {actionError && <p className="mb-2 text-red-600">{actionError}</p>}
            {requests.length === 0 ? (
                <p>No pending requests.</p>
            ) : (
                <ul className="space-y-2">
                    {requests.map((request) => (
                        <RequestItem
                            key={request.id}
                            request={request}
                            onAccept={handleAccept}
                            busy={busyId === request.id}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}