import { useState, useEffect } from "react";
import { Users } from "lucide-react";

import { userFriends } from "../services/friendshipService";
import { FriendsList } from "../components/FriendsList";
import { Page, EmptyState, LoadingList, ErrorMessage } from "../components/PageLayout";

export function ListFriends()
{
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchFriends()
        {
            try
            {
                const result = await userFriends();
                setFriends(result.friends);
            }
            catch (e)
            {
                console.error("Error fetching friends:", e);
                setError("We couldn't load your friends. Please try again.");
            }
            finally
            {
                setLoading(false);
            }
        }
        fetchFriends();
    }, []);

    function renderContent()
    {
        if (loading) return <LoadingList />;
        if (error) return <ErrorMessage>{error}</ErrorMessage>;
        if (friends.length === 0)
            return (
                <EmptyState
                    icon={Users}
                    title="No friends yet"
                    text="Send a friend request from someone's profile to start chatting and working together."
                />
            );
        return <FriendsList friends={friends} />;
    }

    const subtitle = !loading && friends.length > 0
        ? `${friends.length} ${friends.length === 1 ? "friend" : "friends"}`
        : "The people you work with";

    return (
        <Page title="Friends" subtitle={subtitle}>
            {renderContent()}
        </Page>
    );
}
