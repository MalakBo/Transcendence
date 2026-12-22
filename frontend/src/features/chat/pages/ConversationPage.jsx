import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getMessages } from "../services/chatApi";
import { socket } from "../services/chatSocket";
import { useAuth } from "../../../context/AuthContext.jsx";
import MessagePanel from "../components/MessagePanel.jsx";

export default function ConversationPage() {
  const { conversationId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sendError, setSendError] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
  let cancelled = false;

  setLoading(true);
  setError(null);
  setMessages([]);

  const loadMessages = async () => {
    try {
      const data = await getMessages(conversationId);
      if (cancelled) return;

      // keep live messages that arrived while the request was running
      setMessages((prev) => {
        const ids = new Set(data.map((m) => m.id));
        return [...data, ...prev.filter((m) => !ids.has(m.id))];
      });
      setError(null);
    } catch (err) {
      if (!cancelled) setError(err.message);
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  const handleConnect = () => {
    socket.emit("conversation:join", conversationId);
    loadMessages();
  };

  const handleNewMessage = (message) => {
    if (String(message.conversationId) !== String(conversationId)) return;
    setMessages((prev) =>
      prev.some((m) => m.id === message.id) ? prev : [...prev, message]
    );
  };

  socket.on("connect", handleConnect);
  socket.on("message:new", handleNewMessage);

  if (socket.connected) socket.emit("conversation:join", conversationId);
  loadMessages();

  return () => {
    cancelled = true;
    socket.off("connect", handleConnect);
    socket.off("message:new", handleNewMessage);
  };
}, [conversationId]);

  const handleSendMessage = (e) => {
    e.preventDefault();

    const content = newMessage.trim();

    if (!content || sending) return;

    setSending(true);
    setSendError(null);

    socket.timeout(5000).emit(
      "message:send",
      { conversationId, content },
      (err, response) => {
        setSending(false);

        if (err || !response?.ok) {
          setSendError(response?.error || "Message not sent. Please try again.");
          return;
        }

        setNewMessage("");
      }
    );
  };

  if (loading) return <p>Loading...</p>;
  if (error && messages.length === 0) return <p>{error}</p>;

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
      <div className="flex min-h-0 flex-1 flex-col">
        {messages.length === 0 ? (
          <p>No messages yet</p>
        ) : (
          <MessagePanel messages={messages} myId={user?.id} />
        )}
      </div>

      <form
        onSubmit={handleSendMessage}
        className="mt-4 flex shrink-0 gap-2 border-t pt-4"
      >
        <input
          maxLength={2000}
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Write a message..."
          className="flex-1 border rounded-lg px-4 py-2 bg-background outline-none focus:ring-2 focus:ring-primary"
        />

        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="bg-primary text-primary-foreground px-5 py-2 rounded-lg disabled:opacity-50"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>

      {sendError && (
        <p className="mt-2 text-sm text-destructive">{sendError}</p>
      )}
    </div>
  );
}