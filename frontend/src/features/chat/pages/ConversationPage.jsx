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
  const [newMessage, setNewMessage] = useState("");
  useEffect(() => {
      const loadMessages = async () => {
        try {
          const data = await getMessages(conversationId);
          setMessages(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
    };
    loadMessages();
}, [conversationId]);

    useEffect(() => {

      const handleNewMessage = (message) => {

        if (message.conversationId !== conversationId) {
          return;
        }
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) {
            return prev;
          }

          return [...prev, message];
        });
      };

      socket.on("message:new", handleNewMessage);

      socket.emit("conversation:join", conversationId);

      return () => {
        socket.off("message:new", handleNewMessage);
      };

}, [conversationId]);

    const handleSendMessage = (e) => {
            e.preventDefault();

            const content = newMessage.trim();

            if (!content) return;

            socket.emit("message:send", {
              conversationId,
              content,
            });
        
            setNewMessage("");
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;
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
      className="mt-4 flex shrink-0 gap-2 border-t pt-4">
      <input
        type="text"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="Write a message..."
        className="flex-1 border rounded-lg px-4 py-2 bg-background outline-none focus:ring-2 focus:ring-primary"
      />
      <button
        type="submit"
        disabled={!newMessage.trim()}
        className="bg-primary text-primary-foreground px-5 py-2 rounded-lg disabled:opacity-50"
      >
        Send
      </button>
    </form>
  </div>
);
}
