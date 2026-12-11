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
                        You are about to permanently delete
                        the account of {user?.name}.
                        This action cannot be undone.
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
                        disabled={loading}
                        onClick={onConfirm}
                    >
                        {loading ? "Deleting..." : "Delete user"}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}