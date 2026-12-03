import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { UserPlus } from "lucide-react";

import { Button } from "../../../components/ui/button";
import { userFriends } from "../services/friendshipService";
import { FriendsList } from "../components/FriendsList";
import { Page } from "../components/PageLayout";

function RequestsLink()
{
    return (
        <Button asChild variant="outline" size="sm">
            <Link to="/friends/requests">
                <UserPlus />
                Friend requests
            </Link>
        </Button>
    );
}

function Message({ children, className = "text-muted-foreground" })
{
    return <p className={`text-center ${className}`}>{children}</p>;
}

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
                setError("Failed to load friends, do you have any?");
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
        if (loading) return <Message>Loading...</Message>;
        if (error) return <Message className="text-destructive">{error}</Message>;
        if (friends.length === 0) return <Message>You don't have any friends yet, try making some.</Message>;
        return <FriendsList friends={friends} />;
    }

    return (
        <Page title="Friends" action={<RequestsLink />}>
            {renderContent()}
        </Page>
    );
}