import { useState } from "react";
import { UserMinus } from "lucide-react";

import { Button } from "../../../components/ui/button";
import { removeRequest } from "../services/friendshipService";

export function RemoveFriendButton({ userId, name, onRemoved })
{
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    async function handleClick(event)
    {
        event.stopPropagation();
        if (!window.confirm(`Remove ${name} from your friends?`))
            return;

        setBusy(true);
        setError(null);
        try
        {
            await removeRequest(userId);
            console.log("heeeeeeeeere2");
            onRemoved(userId);
        }
        catch (e)
        {
            setError(e.message ?? "Failed to remove friend");
        }
        finally
        {
            setBusy(false);
        }
    }

    return (
        <Button
            variant={error ? "destructive" : "ghost"}
            size="icon"
            aria-label="Remove friend"
            title={error ?? "Remove friend"}
            disabled={busy}
            onClick={handleClick}
        >
            <UserMinus className="size-5" />
        </Button>
    );
}