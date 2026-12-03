import { useState } from "react";
import { Check, UserPlus } from "lucide-react";

import { Button } from "../../../components/ui/button";
import { sendRequest } from "../services/friendshipService";

export function SendRequestButton({ receiverId })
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

    function renderLabel()
    {
        if (status === "sent") return <><Check />Request sent</>;
        if (status === "sending") return "Sending...";
        return <><UserPlus />Add friend</>;
    }

    return (
        <Button
            variant={error ? "destructive" : "outline"}
            size="sm"
            title={error ?? undefined}
            disabled={status !== "idle"}
            onClick={handleClick}
        >
            {renderLabel()}
        </Button>
    );
}