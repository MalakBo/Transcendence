import { useState, useEffect } from "react";
import { userFriends } from "../services/friendshipService";
import { FriendsList } from "../components/FriendsList";

export function ListFriends()
{
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchFriends() {
            try {
                const result = await userFriends();
                setFriends(result.friends);
            } catch (error) {
                console.error("Error fetching friends:", error);
                setError("Failed to load friends, do you have any?");
            } finally {
                setLoading(false);
            }
        }
        fetchFriends();
    }, []);

    if (loading) {
        return <p>Loading friends...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <section>
            <h2 className="mb-4 text-2xl font-semibold">Friends list</h2>
            {friends.length === 0 ? (
                <p>You don't have any friends yet, try make some</p>
            ) : (
                <FriendsList friends={friends} />
            )}
        </section>
    );
}