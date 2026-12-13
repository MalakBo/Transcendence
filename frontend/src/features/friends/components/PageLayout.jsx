import { NavLink } from "react-router-dom";

import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Title } from "../../../components/ui/Title";
import { Alert } from "../../../components/ui/Alert";
import PresenceDot from "../../presence/components/PresenceDot";

export function getInitials(name = "")
{
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export function Page({ title, subtitle, children })
{
    return (
        <div className="em-friends">
            <Title title={title} subtitle={subtitle} />
            <nav className="em-tabs">
                <NavLink to="/friends" end className="em-tab">Requests</NavLink>
                <NavLink to="/friends/list" className="em-tab">Friends</NavLink>
            </nav>
            {children}
        </div>
    );
}

export function FriendAvatar({ user, showPresence = false })
{
    return (
        <div className="em-friend-avatar">
            <Avatar>
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            {showPresence && (
                <span className="em-friend-presence">
                    <PresenceDot userId={user.id} />
                </span>
            )}
        </div>
    );
}

export function EmptyState({ icon: Icon, title, text })
{
    return (
        <div className="em-empty">
            <span className="em-empty-icon"><Icon size={24} /></span>
            <h2>{title}</h2>
            <p>{text}</p>
        </div>
    );
}

export function LoadingList()
{
    return (
        <div className="em-friend-list" aria-label="Loading">
            <div className="em-friend-skeleton" />
            <div className="em-friend-skeleton" />
            <div className="em-friend-skeleton" />
        </div>
    );
}

export function ErrorMessage({ children })
{
    return <Alert>{children}</Alert>;
}
