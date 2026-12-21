import { usePresence } from "../context/PresenceContext";

export default function PresenceDot({ userId }) {
  const { onlineIds } = usePresence();
  const online = onlineIds.has(userId);

  return (
    <span
      className={`inline-block size-2.5 rounded-full ${
        online ? "bg-green-500" : "bg-gray-400"
      }`}
      title={online ? "Online" : "Offline"}
      aria-label={online ? "Online" : "Offline"}
    />
  );
}