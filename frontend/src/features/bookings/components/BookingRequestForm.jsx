
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBookingRequest } from "../services/bookingServices.js";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BookingRequestForm({
  role = "PROVIDER",
  eventId,
  providerServiceId,
  services = [],
  events = [],
  bookings = []
}) {
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Only active services can be selected
  const activeServices = services.filter(
    (service) => service.isActive === true
  );
  const isProvider = role === "PROVIDER";
  const isOrganizer = role === "ORGANIZER";

  const finalEventId = isProvider
    ? eventId
    : selectedEventId;

  const finalServiceId = isProvider
    ? selectedServiceId
    : providerServiceId;
  const existingBooking = bookings.find(
  booking =>
    booking.eventId === finalEventId &&
    booking.providerServiceId === finalServiceId &&
    (
      booking.status === "PENDING" ||
      booking.status === "ACCEPTED"
    )
);
  const duplicateMessage = existingBooking
  ? `An active booking already exists for this event and service (${existingBooking.status.toLowerCase()}).`
  : "";

  const isSubmitDisabled =
  loading ||
  (!isProvider && !isOrganizer) ||
  !finalEventId ||
  !finalServiceId ||
  !message.trim() ||
  Boolean(existingBooking) ||
  (isProvider && activeServices.length === 0) ||
  (isOrganizer && events.length === 0);

  async function handleSubmit(event) {
  event.preventDefault();
  setError("");

  if (loading) return;

  if (!isProvider && !isOrganizer) {
    setError("You are not authorized to create bookings.");
    return;
  }

  if (existingBooking) {
    setError(duplicateMessage);
    return;
  }

  if (!finalEventId) {
    setError(
      isOrganizer
        ? "Please select an event."
        : "Event information is missing."
    );
    return;
  }

  if (!finalServiceId) {
    setError(
      isProvider
        ? "Please select a service."
        : "Service information is missing."
    );
    return;
  }

  if (!message.trim()) {
    setError(
      isProvider
        ? "Please enter a message for the organizer."
        : "Please enter a message for the provider."
    );
    return;
  }

  try {
    setLoading(true);

    await createBookingRequest(
      finalEventId,
      finalServiceId,
      message.trim()
    );

    navigate("/bookings");
  } catch (err) {
    setError(err.message || "Failed to send booking request.");
  } finally {
    setLoading(false);
  }
}

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Provider: select a service */}
      {isProvider && (
        <div className="space-y-2">
          <Label htmlFor="providerService">
            Select your service
          </Label>

          <Select
            value={selectedServiceId}
            onValueChange={setSelectedServiceId}
            disabled={loading || activeServices.length === 0}
            required
          >
            <SelectTrigger
              id="providerService"
              className="w-full"
            >
              <SelectValue placeholder="Choose a service" />
            </SelectTrigger>

            <SelectContent>
              {activeServices.map((service) => (
                <SelectItem
                  key={service.id}
                  value={service.id}
                >
                  {service.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {activeServices.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No active services are available.
            </p>
          )}
        </div>
      )}

      {/* Organizer: select an event */}
      {isOrganizer && (
        <div className="space-y-2">
          <Label htmlFor="organizerEvent">
            Select your event
          </Label>

          <Select
            value={selectedEventId}
            onValueChange={setSelectedEventId}
            disabled={loading || events.length === 0}
            required
          >
            <SelectTrigger
              id="organizerEvent"
              className="w-full"
            >
              <SelectValue placeholder="Choose an event" />
            </SelectTrigger>

            <SelectContent>
              {events.map((event) => (
                <SelectItem
                  key={event.id}
                  value={event.id}
                >
                  {event.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {events.length === 0 && (
            <p className="text-sm text-muted-foreground">
              You don't have any events available.
            </p>
          )}
        </div>
      )}

      {/* Booking request message */}
      <div className="space-y-2">
        <Label htmlFor="message">
          {isProvider
            ? "Message to organizer"
            : "Message to provider"}
        </Label>

        <Textarea
          id="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={
            isProvider
              ? "Explain why your service is suitable for this event..."
              : "Describe your event and service requirements..."
          }
          rows={5}
          maxLength={1000}
          className="min-h-28 w-full rounded-lg border"
          disabled={loading}
          required
        />

        <p className="text-right text-xs text-muted-foreground">
          {message.length}/1000 characters
        </p>
      </div>

      {/* Error message */}

      {existingBooking && (
      <div
        role="alert"
        className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
      >
        {duplicateMessage}
      </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Submit button */}
      <Button
        type="submit"
        disabled={isSubmitDisabled}
        className="w-full sm:w-auto"
      >
        {loading ? "Sending..." : "Send Booking Request"}
      </Button>
    </form>
  );
}