import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";

import { FriendAvatar } from "./PageLayout";
import { useAuth } from "../../../context/AuthContext";
import { providerByUserId } from "../services/friendshipService";
import { openConversation } from "../../chat/services/chatApi";

function FriendCard({ friend })
{
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const isProvider = currentUser?.role === "PROVIDER";

    async function openProfile()
    {
        if (isProvider) {
            navigate(`/organizer/${friend.id}`);
            return;
        }
        try {
            const provider = await providerByUserId(friend.id);
            navigate(`/providers/${provider.id}`);
        } catch {
            console.error("This user has no provider profile yet.");
        }
    }

    async function openChat(event)
    {
        event.stopPropagation();
        try {
            const conversation = await openConversation(friend.id);
            navigate(`/chat/${conversation.id}`);
        } catch (e) {
            console.error("Could not open conversation:", e.message);
        }
    }

    function handleKeyDown(event)
    {
        if (event.key === "Enter" && event.target === event.currentTarget)
            openProfile();
    }

    return (
        <div
            className="em-friend-card clickable"
            role="link"
            tabIndex={0}
            onClick={openProfile}
            onKeyDown={handleKeyDown}
        >
            <FriendAvatar user={friend} showPresence />
            <div className="em-friend-info">
                <span className="em-friend-name">{friend.name}</span>
                <span className="em-friend-meta">
                    {isProvider ? "Organizer" : "Provider"}
                </span>
            </div>
            <div className="em-friend-actions">
                <button
                    className="em-icon-button"
                    aria-label={`Message ${friend.name}`}
                    title="Send a message"
                    onClick={openChat}
                >
                    <MessageCircle />
                </button>
            </div>
        </div>
    );
}

export function FriendsList({ friends })
{
    return (
        <div className="em-friend-list">
            {friends.map((friend) => (
                <FriendCard key={friend.id} friend={friend} />
            ))}
        </div>
    );
}
