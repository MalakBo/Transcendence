import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../../../services/api.js";
import { socket } from "../../chat/services/chatSocket.js";

const PresenceContext = createContext(new Set());

export function PresenceProvider({ children }) {
  const [onlineIds, setOnlineIds] = useState(new Set());

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest("/api/presence/online");
        setOnlineIds(new Set(data.ids));
      } catch (e) {
        console.error("presence load failed:", e.message);
      }
    };
    load();

    const onUpdate = ({ userId, online }) => {
      setOnlineIds((prev) => {
        const next = new Set(prev);
        if (online) next.add(userId);
        else next.delete(userId);
        return next;
      });
    };

    socket.on("presence:update", onUpdate);
    socket.on("connect", load);

    return () => {
      socket.off("presence:update", onUpdate);
      socket.off("connect", load);
    };
  }, []);

  return (
    <PresenceContext.Provider value={onlineIds}>
      {children}
    </PresenceContext.Provider>
  );
}
export function usePresence() {
  return useContext(PresenceContext);
}
