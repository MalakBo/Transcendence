import { useEffect, useState } from "react";
import { getConversations } from "../services/chatApi";
import { useParams } from "react-router-dom";


export default function ChatPage() {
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

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  if (conversations.length === 0) return <p>No conversations yet</p>;

  return (
  <ul>
    {conversations.map((c) => (
      <li key={c.id}>
        <Link to={`/chat/${c.id}`}>
          <p>{c.with?.name}</p>
          <p>{c.lastMessage?.content ?? "No messages yet"}</p>
        </Link>
      </li>
    ))}
  </ul> 
);
}