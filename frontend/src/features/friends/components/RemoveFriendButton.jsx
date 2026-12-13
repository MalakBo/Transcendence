import { useState } from "react";
import { UserMinus } from "lucide-react";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogTitle,
    AlertDialogDescription,
} from "../../../components/ui/alert-dialog";
import { Alert } from "../../../components/ui/Alert";
import { removeRequest } from "../services/friendshipService";

export function RemoveFriendButton({ userId, name, onRemoved })
{
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    function openDialog(event)
    {
        event.stopPropagation();
        setError(null);
        setOpen(true);
    }

    async function removeFriend()
    {
        setBusy(true);
        setError(null);
        try
        {
            await removeRequest(userId);
            setOpen(false);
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
        <>
            <button
                className="em-icon-button"
                aria-label="Remove friend"
                title="Remove friend"
                onClick={openDialog}
            >
                <UserMinus />
            </button>

            <AlertDialog open={open} onOpenChange={(value) => !busy && setOpen(value)}>
                <AlertDialogContent className="em-dialog" onClick={(event) => event.stopPropagation()}>
                    <span className="em-dialog-icon"><UserMinus size={22} /></span>

                    <AlertDialogTitle className="em-dialog-title">
                        Remove {name ?? "this friend"}?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="em-dialog-text">
                        You won't see each other in your friends list anymore.
                        You can send a new friend request later.
                    </AlertDialogDescription>

                    {error && <Alert>{error}</Alert>}

                    <div className="em-dialog-buttons">
                        <button
                            className="em-button em-button-white em-button-sm"
                            disabled={busy}
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="em-button em-button-primary em-button-sm"
                            disabled={busy}
                            onClick={removeFriend}
                        >
                            {busy ? "Removing..." : "Remove"}
                        </button>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
