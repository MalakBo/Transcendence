import { ArrowDownLeft, ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

function getStatusVariant(status) {
  switch (status) {
    case "ACCEPTED":
      return "default";

    case "REJECTED":
    case "CANCELLED":
      return "destructive";

    case "PENDING":
      return "secondary";

    default:
      return "outline";
  }
}

export default function BookingCard({ booking, updating, onDecision }) {
  const isIncoming =
    booking.direction === "INCOMING";

  const requestMessage =
    booking.initiatedBy === "PROVIDER"
      ? booking.providerMessage
      : booking.organizerMessage;

  const responseMessage =
    booking.initiatedBy === "PROVIDER"
      ? booking.organizerMessage
      : booking.providerMessage;
  return (
    <Card>
      {/*booking header*/}
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle className="break-words text-lg">
              {booking.eventTitle || "Unknown Event"}
            </CardTitle>

            <CardDescription>
              {booking.serviceName || "Unknown Service"}
            </CardDescription>
          </div>

          <Badge
            variant={getStatusVariant(booking.status)}
          >
            {booking.status}
          </Badge>
        </div>

        {/*request direction*/}
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          {isIncoming ? (
            <ArrowDownLeft className="size-4" />
          ) : (
            <ArrowUpRight className="size-4" />
          )}

          {isIncoming
            ? "Incoming request"
            : "Outgoing request"}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/*request msg*/}
        <div className="space-y-2 rounded-lg bg-muted p-4">
          <p className="text-sm font-medium">
            Request message
          </p>

          <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
            {requestMessage || "No message provided."}
          </p>
        </div>

        {/*response msg*/}
        {responseMessage && (
          <div className="space-y-2 rounded-lg border border-border p-4">
            <p className="text-sm font-medium">
              Response message
            </p>

            <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {responseMessage}
            </p>
          </div>
        )}
        {/*receiver actions*/}
        {booking.canRespond === true &&
          booking.status === "PENDING" && (
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={updating}
                onClick={() =>
                  onDecision(
                    booking,
                    "ACCEPTED"
                  )
                }
              >
                Accept
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={updating}
                onClick={() =>
                  onDecision(
                    booking,
                    "REJECTED"
                  )
                }
              >
                Reject
              </Button>
            </div>
          )}
        {/*sender waiting state*/}
        {booking.direction === "OUTGOING" &&
          booking.status === "PENDING" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4" />
              Waiting for a response
            </div>
          )}
      </CardContent>
      {/*booking date*/}
      <CardFooter className="mt-auto border-t pt-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="size-4" />
          Created on{" "}
          {new Date(
            booking.createdAt
          ).toLocaleDateString()}
        </div>
      </CardFooter>
    </Card>
  );
}
