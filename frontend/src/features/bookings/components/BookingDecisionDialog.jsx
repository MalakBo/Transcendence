import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export default function BookingDecisionDialog({
  decision, message, error, updating, onMessageChange, onClose, onConfirm
}) {
  return (
    <Dialog
      open={decision !== null}
      onOpenChange={(open) => {
        if (!open && !updating) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!updating}>
        <DialogHeader>
          <DialogTitle>
            {decision?.status === "ACCEPTED"
              ? "Accept booking request"
              : "Reject booking request"}
          </DialogTitle>

          <DialogDescription>
            {decision?.status === "ACCEPTED"
              ? "Confirm that you want to accept this booking request."
              : "Confirm that you want to reject this booking request."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="responseMessage">
            Response message (optional)
          </Label>

          <Textarea
            id="responseMessage"
            value={message}
            onChange={(event) =>
              onMessageChange(event.target.value)
            }
            placeholder="Write a response..."
            maxLength={1000}
            rows={4}
            disabled={updating}
            className="min-h-24 rounded-lg border"
          />

          <p className="text-right text-xs text-muted-foreground">
            {message.length}/1000 characters
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={updating}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant={
              decision?.status === "REJECTED"
                ? "destructive"
                : "default"
            }
            disabled={updating || !decision}
            onClick={onConfirm}
          >
            {updating
              ? "Updating..."
              : decision?.status === "ACCEPTED"
              ? "Confirm acceptance"
              : "Confirm rejection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
