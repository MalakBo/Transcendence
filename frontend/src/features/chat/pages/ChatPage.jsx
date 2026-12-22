import { useEffect, useState } from "react";
import { Link, Outlet, useMatch } from "react-router-dom";
import { getConversations } from "../services/chatApi";
import { useAuth } from "../../../context/AuthContext.jsx";
import PresenceDot from "../../presence/components/PresenceDot";
import { socket } from "../services/chatSocket";

function formatTime(iso) {
  const date = new Date(iso);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
}

function Avatar({ name, url }) {
  if (url) {
    return <img src={url} alt={name} className="size-12 shrink-0 rounded-full object-cover" />;
  }
  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
      {name?.charAt(0).toUpperCase() ?? "?"}
    </div>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const match = useMatch("/chat/:conversationId");
  const openId = match?.params.conversationId;

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const data = await getConversations();
        setConversations(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadConversations();
  }, []);

  useEffect(() => {
  const handleNewMessage = (message) => {
    setConversations((prev) => {
      const updated = prev.map((conversation) => {
        if (String(conversation.id) !== String(message.conversationId)) {
          return conversation;
        }

        return {
          ...conversation,
          lastMessage: message,
        };
      });

      return updated.sort((a, b) => {
        const timeA = new Date(
          a.lastMessage?.createdAt ?? 0
        ).getTime();

        const timeB = new Date(
          b.lastMessage?.createdAt ?? 0
        ).getTime();

        return timeB - timeA;
      });
    });
  };

  socket.on("message:new", handleNewMessage);

  return () => {
    socket.off("message:new", handleNewMessage);
  };
}, []);

  if (loading) return <p className="p-8 text-muted-foreground">Loading...</p>;
  if (error) return <p className="p-8 text-destructive">{error}</p>;
  if (conversations.length === 0) {
  return (
    <div className="flex h-[calc(100dvh_-_11.7rem)] items-center justify-center p-6 sm:h-[calc(100dvh_-_9.4rem)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xl font-semibold">No conversations yet</p>
        <p className="text-muted-foreground">
          You don't have any messages yet. Start a conversation with one of your friends!
        </p>
        <Link to="/friends/list" className="text-primary underline underline-offset-4">
          View your friends
        </Link>
      </div>
    </div>
  );
}


  return (
    <div className="flex h-[calc(100dvh_-_11.7rem)] overflow-hidden sm:h-[calc(100dvh_-_9.4rem)]">
      <aside
        className={`${openId ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col border-r md:w-96`}
      >
        <div className="space-y-3 p-4">
          <h1 className="text-xl font-bold">Messages</h1>
        </div>

        <ul className="flex-1 overflow-y-auto">
                {conversations.map((c) => {
            const last = c.lastMessage;
            const mine = last?.senderId === user?.id;

        return (
                <li key={c.id}>
                <Link
                  to={`/chat/${c.id}`}
                  className={`flex items-center gap-3 p-4 transition-colors hover:bg-muted ${
                    c.id === openId ? "bg-muted" : ""
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar name={c.with?.name} url={c.avatarUrl}/>
                    <span className="absolute bottom-0 right-0 flex rounded-full ring-2 ring-background">
                    <PresenceDot userId={c.with?.id} />
                    </span>
                </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate font-semibold">{c.with?.name}</p>
                      {last && (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatTime(last.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {last ? `${mine ? "You: " : ""}${last.content}` : "No messages yet"}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>

      <section
        className={`${openId ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}
      >
        {openId ? (
          <Outlet />
        ) : (
          <p className="m-auto text-muted-foreground">Select a conversation</p>
        )}
      </section>
    </div>
  );
}