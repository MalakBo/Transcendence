import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiRequest } from "../../../services/api.js";
import { socket } from "../../chat/services/chatSocket.js";

const PresenceContext = createContext(null);

export function PresenceProvider({ children }) {
  const [onlineIds, setOnlineIds] = useState(new Set());

  const refreshPresence = useCallback(async () => {
    try {
      const data = await apiRequest("/api/presence/online");
      setOnlineIds(new Set(data.ids));
    } catch (e) {
      console.error("presence load failed:", e.message);
    }
  }, []);

  useEffect(() => {
    refreshPresence();

    const onUpdate = ({ userId, online }) => {
      setOnlineIds((prev) => {
        const next = new Set(prev);
        if (online)
          next.add(userId);
        else
          next.delete(userId);
        return next;
      });
    };

    socket.on("presence:update", onUpdate);
    socket.on("presence:refresh", refreshPresence);
    socket.on("connect", refreshPresence);

    return () => {
      socket.off("presence:update", onUpdate);
      socket.off("presence:refresh", refreshPresence);
      socket.off("connect", refreshPresence);
    };
  }, [refreshPresence]);

  return (
    <PresenceContext.Provider value={{ onlineIds, refreshPresence }}>
      {children}
    </PresenceContext.Provider>
  );
}

export function usePresence() {
  return useContext(PresenceContext);
}
