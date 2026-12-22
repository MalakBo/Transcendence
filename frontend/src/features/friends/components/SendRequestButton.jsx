import { useState } from "react";
import { Check, UserPlus } from "lucide-react";

import { sendRequest } from "../services/friendshipService";

export function SendRequestButton({ receiverId, friendship })
{
    const [status, setStatus] = useState("idle");
    const [error, setError] = useState(null);

    async function handleClick()
    {
        setStatus("sending");
        setError(null);

        try
        {
            await sendRequest(receiverId);
            setStatus("sent");
        }
        catch (e)
        {
            setError(e.message ?? "Failed to send request");
            setStatus("idle");
        }
    }

    if (friendship?.status === "PENDING")
    return (
        <button className="em-button em-button-white em-button-sm" disabled>
            {friendship.sentByMe ? "Request sent" : "They already sent you a request"}
        </button>
    );
    
    function renderLabel()
    {
        if (status === "sent") return <><Check />Request sent</>;
        if (status === "sending") return "Sending...";
        return <><UserPlus />Add friend</>;
    }

    const color = error ? "danger" : status === "sent" ? "white" : "primary";

    return (
        <button
            className={`em-button em-button-${color} em-button-sm`}
            title={error ?? undefined}
            disabled={status !== "idle"}
            onClick={handleClick}
        >
            {renderLabel()}
        </button>
    );
}
