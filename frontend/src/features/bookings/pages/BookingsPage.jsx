import { useState, useEffect } from "react";
import { getBookings, updateBookingStatus } from "../services/bookingServices.js";
import { useAuth } from "../../../context/AuthContext";

import { ClipboardList, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import BookingCard from "../components/BookingCard.jsx";
import BookingStats from "../components/BookingStats.jsx";
import BookingDecisionDialog from "../components/BookingDecisionDialog.jsx";

export default function BookingsPage() {
  const { user: currentUser } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [decision, setDecision] = useState(null);
  const [message, setMessage] = useState("");
  const [decisionError, setDecisionError] = useState("");

  // Retrieve bookings when the authenticated user changes.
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

  const incomingCount = bookings.filter(
    (booking) => booking.direction === "INCOMING"
  ).length;

  const outgoingCount = bookings.filter(
    (booking) => booking.direction === "OUTGOING"
  ).length;

  const query = search.trim().toLowerCase();
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch =
      (booking.eventTitle || "").toLowerCase().includes(query) ||
      (booking.serviceName || "").toLowerCase().includes(query);

    const matchesDirection = filter === "ALL" || booking.direction === filter;
    const matchesStatus = statusFilter === "ALL" || booking.status === statusFilter;

    return matchesSearch && matchesDirection && matchesStatus;
  });

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setFilter("ALL");
  }

  function openDecisionDialog(booking, status) {
    setDecision({ bookingId: booking.id, status });
    setMessage("");
    setDecisionError("");
  }

  function closeDecisionDialog() {
    setDecision(null);
    setMessage("");
    setDecisionError("");
  }

  async function handleBookingDecision() {
    if (!decision || updating) return;

    const { bookingId, status } = decision;
    const responseMessage = message.trim();

    setUpdating(true);
    setDecisionError("");
    setError("");

    try {
      await updateBookingStatus(bookingId, status, responseMessage);

      const messageField = currentUser?.role === "ORGANIZER"
        ? "organizerMessage"
        : "providerMessage";

      setBookings(previous => previous.map(booking => {
        if (booking.id !== bookingId) return booking;

        return {
          ...booking,
          status,
          canRespond: false,
          [messageField]: responseMessage || null
        };
      }));

      closeDecisionDialog();

      try {
        const data = await getBookings();
        setBookings(data.bookings);
      } catch {
        setError("Booking updated, but the list could not be refreshed.");
      }
    } catch (err) {
      setDecisionError(err.message || "Failed to update booking.");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">

      {/*page heading*/}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          My Bookings
        </h1>

        <p className="text-muted-foreground">
          Manage your incoming and outgoing booking requests.
        </p>
      </div>

      <BookingStats
        total={bookings.length}
        incoming={incomingCount}
        outgoing={outgoingCount}
        loading={loading}
      />

      {/*page error*/}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {/*booking filters*/}
      <Tabs value={filter} onValueChange={setFilter}>
        {/*search and status filters*/}
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3">

            {/*search*/}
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

            {/*status filter*/}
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

            {/*reset filters*/}
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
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

          {/*loading state*/}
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
            /*booking cards*/
            <div className="grid gap-4 md:grid-cols-2">
              {filteredBookings.map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  updating={updating}
                  onDecision={openDecisionDialog}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <BookingDecisionDialog
        decision={decision}
        message={message}
        error={decisionError}
        updating={updating}
        onMessageChange={setMessage}
        onClose={closeDecisionDialog}
        onConfirm={handleBookingDecision}
      />

    </section>
  );
}
