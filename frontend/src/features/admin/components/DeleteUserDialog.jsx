import { Button } from "@/components/ui/button";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel
} from "@/components/ui/alert-dialog";

export default function DeleteUserDialog({
    user,
    onClose,
    onConfirm,
    loading,
    error
}) {
    const canDelete = user?.canDelete === true;

    return (
        <AlertDialog
            open={Boolean(user)}
            onOpenChange={open => {
                if (!open && !loading) {
                    onClose();
                }
            }}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Delete user?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                        {canDelete
                            ? `You are about to permanently delete the account of ${user?.name}. This action cannot be undone.`
                            : user?.deleteReason || "Deletion eligibility is unavailable. Refresh the page and try again."}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-destructive"
                    >
                        {error}
                    </p>
                )}

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>
                        Cancel
                    </AlertDialogCancel>

                    <Button
                        variant="destructive"
                        disabled={loading || !canDelete}
                        onClick={onConfirm}
                    >
                        {loading ? "Deleting..." : "Delete user"}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
