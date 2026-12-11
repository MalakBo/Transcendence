import { useState, useEffect } from "react";
import {
  getBookings,
  updateBookingStatus,
} from "../services/bookingServices.js";

import { useAuth } from "../../../context/AuthContext";

import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Clock,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";


export default function BookingsPage() {
  const { user: currentUser } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Booking direction filter
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  // Accept / Reject dialog
  const [decision, setDecision] = useState(null);
  const [message, setMessage] = useState("");
  const [decisionError, setDecisionError] = useState("");

  // Retrieve bookings
  useEffect(() => {
    if (!currentUser?.id) return;

    let cancelled = false;

    async function loadBookings() {
      setLoading(true);
      setError("");

      try {
        const data = await getBookings();

        if (!cancelled) {
          setBookings(data.bookings);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load bookings.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [currentUser?.id]);

  // Booking statistics
  const incomingCount = bookings.filter(
    (booking) => booking.direction === "INCOMING"
  ).length;

  const outgoingCount = bookings.filter(
    (booking) => booking.direction === "OUTGOING"
  ).length;

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
  const query = search.trim().toLowerCase();

  const matchesSearch =
    (booking.eventTitle || "").toLowerCase().includes(query) ||
    (booking.serviceName || "").toLowerCase().includes(query);

  const matchesDirection =
    filter === "ALL" ||
    booking.direction === filter;

  const matchesStatus =
    statusFilter === "ALL" ||
    booking.status === statusFilter;

  return matchesSearch && matchesDirection && matchesStatus;
});

  // Open the decision dialog
  function openDecisionDialog(booking, status) {
    setDecision({
      bookingId: booking.id,
      status,
    });

    setMessage("");
    setDecisionError("");
  }

  // Accept or reject a booking
  async function handleBookingDecision() {
    if (!decision || updatingId !== null) return;

    const { bookingId, status } = decision;

    setUpdatingId(bookingId);
    setDecisionError("");
    setError("");

    try {
      await updateBookingStatus(
        bookingId,
        status,
        message.trim()
      );

      // Update the local booking after successful API call
      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status,
                canRespond: false,
                ...(currentUser?.role === "ORGANIZER"
                  ? { organizerMessage: message.trim() }
                  : { providerMessage: message.trim() }),
              }
            : booking
        )
      );

      setDecision(null);
      setMessage("");

      // Retrieve the latest bookings from the backend
      try {
        const data = await getBookings();
        setBookings(data.bookings);
      } catch {
        setError(
          "Booking updated, but the list could not be refreshed."
        );
      }
    } catch (err) {
      setDecisionError(
        err.message || "Failed to update booking."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Badge appearance based on booking status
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

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">

      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          My Bookings
        </h1>

        <p className="text-muted-foreground">
          Manage your incoming and outgoing booking requests.
        </p>
      </div>

      {/* Booking statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Total bookings</CardDescription>
              <ClipboardList className="size-5 text-primary" />
            </div>

            <CardTitle className="text-3xl">
              {loading ? (
                <Skeleton className="h-9 w-12" />
              ) : (
                bookings.length
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Incoming</CardDescription>
              <ArrowDownLeft className="size-5 text-primary" />
            </div>

            <CardTitle className="text-3xl">
              {loading ? (
                <Skeleton className="h-9 w-12" />
              ) : (
                incomingCount
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Outgoing</CardDescription>
              <ArrowUpRight className="size-5 text-primary" />
            </div>

            <CardTitle className="text-3xl">
              {loading ? (
                <Skeleton className="h-9 w-12" />
              ) : (
                outgoingCount
              )}
            </CardTitle>
          </CardHeader>
        </Card>

      </div>

      {/* Page error */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {/* Booking filters */}
      <Tabs value={filter} onValueChange={setFilter}>
        {/* Search and status filters */}
<Card>
  <CardContent className="flex flex-wrap items-center gap-3">

    {/* Search */}
    <div className="relative min-w-48 flex-1">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

      <Input
        aria-label="Search bookings"
        placeholder="Search by event or service..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="pl-9"
      />
    </div>

    {/* Status filter */}
    <Select
      value={statusFilter}
      onValueChange={setStatusFilter}
    >
      <SelectTrigger
        aria-label="Filter by booking status"
        className="w-full sm:w-44"
      >
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="ALL">
          All statuses
        </SelectItem>

        <SelectItem value="PENDING">
          Pending
        </SelectItem>

        <SelectItem value="ACCEPTED">
          Accepted
        </SelectItem>

        <SelectItem value="REJECTED">
          Rejected
        </SelectItem>

        <SelectItem value="CANCELLED">
          Cancelled
        </SelectItem>

      </SelectContent>
    </Select>

    {/* Reset filters */}
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        setSearch("");
        setStatusFilter("ALL");
        setFilter("ALL");
      }}
    >
      Reset filters
    </Button>

  </CardContent>
</Card>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="ALL">
            All ({bookings.length})
          </TabsTrigger>

          <TabsTrigger value="INCOMING">
            Incoming ({incomingCount})
          </TabsTrigger>

          <TabsTrigger value="OUTGOING">
            Outgoing ({outgoingCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-4">
          {!loading && !error && (
          <p className="mb-4 text-sm text-muted-foreground">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </p>
        )}

          {/* Loading state */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <Card key={item}>
                  <CardHeader>
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-28" />
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>

          ) : filteredBookings.length === 0 ? (

            /* Empty state */
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <ClipboardList className="size-10 text-muted-foreground" />

                <h2 className="text-lg font-semibold">
                  No bookings found
                </h2>
                  <p className="text-sm text-muted-foreground">
                    {search.trim() || statusFilter !== "ALL"
                      ? "No bookings match your search or selected status."
                      : filter === "INCOMING"
                      ? "You haven't received any booking requests yet."
                      : filter === "OUTGOING"
                      ? "You haven't sent any booking requests yet."
                      : "Your booking requests will appear here."}
                  </p>
              </CardContent>
            </Card>

          ) : (

            /* Booking cards */
            <div className="grid gap-4 md:grid-cols-2">
              {filteredBookings.map((booking) => {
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
                  <Card key={booking.id}>

                    {/* Booking header */}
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

                      {/* Request direction */}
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

                      {/* Request message */}
                      <div className="space-y-2 rounded-lg bg-muted p-4">
                        <p className="text-sm font-medium">
                          Request message
                        </p>

                        <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                          {requestMessage || "No message provided."}
                        </p>
                      </div>

                      {/* Response message */}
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

                      {/* Receiver actions */}
                      {booking.canRespond === true &&
                        booking.status === "PENDING" && (
                          <div className="flex flex-wrap gap-3">
                            <Button
                              type="button"
                              disabled={updatingId !== null}
                              onClick={() =>
                                openDecisionDialog(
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
                              disabled={updatingId !== null}
                              onClick={() =>
                                openDecisionDialog(
                                  booking,
                                  "REJECTED"
                                )
                              }
                            >
                              Reject
                            </Button>
                          </div>
                        )}

                      {/* Sender waiting state */}
                      {booking.direction === "OUTGOING" &&
                        booking.status === "PENDING" && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="size-4" />
                            Waiting for a response
                          </div>
                        )}

                    </CardContent>

                    {/* Booking date */}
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
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Accept / Reject dialog */}
      <Dialog
        open={decision !== null}
        onOpenChange={(open) => {
          if (!open && updatingId === null) {
            setDecision(null);
            setMessage("");
            setDecisionError("");
          }
        }}
      >
        <DialogContent showCloseButton={updatingId === null}>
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
                setMessage(event.target.value)
              }
              placeholder="Write a response..."
              maxLength={1000}
              rows={4}
              disabled={updatingId !== null}
              className="min-h-24 rounded-lg border"
            />

            <p className="text-right text-xs text-muted-foreground">
              {message.length}/1000 characters
            </p>
          </div>

          {decisionError && (
            <p role="alert" className="text-sm text-destructive">
              {decisionError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updatingId !== null}
              onClick={() => {
                setDecision(null);
                setMessage("");
                setDecisionError("");
              }}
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
              disabled={updatingId !== null || !decision}
              onClick={handleBookingDecision}
            >
              {updatingId !== null
                ? "Updating..."
                : decision?.status === "ACCEPTED"
                ? "Confirm acceptance"
                : "Confirm rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </section>
  );
}