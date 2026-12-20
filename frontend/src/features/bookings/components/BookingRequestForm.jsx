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
  role,
  eventId,
  providerServiceId,
  services = [],
  events = [],
  bookings = []
}) {
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const isProvider = role === "PROVIDER";
  const isOrganizer = role === "ORGANIZER";

  const activeServices = services.filter(service => service.isActive === true);
  const items = isProvider ? activeServices : events;
  const selectionInputId = isProvider ? "providerService" : "organizerEvent";
  const selectionLabel = isProvider ? "Select your service" : "Select your event";

  const finalEventId = isProvider ? eventId : selectedId;
  const finalServiceId = isProvider ? selectedId : providerServiceId;
  const trimmedMessage = message.trim();

  const existingBooking = bookings.find(booking =>
    booking.eventId === finalEventId &&
    booking.providerServiceId === finalServiceId &&
    (booking.status === "PENDING" || booking.status === "ACCEPTED")
  );

  const duplicateMessage = existingBooking
    ? `An active booking already exists for this event and service (${existingBooking.status.toLowerCase()}).`
    : "";

  function validateForm() {
    if (!isProvider && !isOrganizer) {
      return "You are not authorized to create bookings.";
    }
    if (existingBooking) return duplicateMessage;
    if (!finalEventId) return isOrganizer ? "Please select an event." : "Event information is missing.";
    if (!finalServiceId) return isProvider ? "Please select a service." : "Service information is missing.";
    if (!items.some(item => item.id === selectedId)) {
      return isProvider ? "Please select an active service." : "Please select one of your events.";
    }
    if (!trimmedMessage) return "Please enter a message.";
    if (message.length > 1000) return "Message cannot exceed 1000 characters.";
    return "";
  }

  const validationError = validateForm();
  const isSubmitDisabled = loading || Boolean(validationError);

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setError(validationError);
    if (validationError) return;

    try {
      setLoading(true);
      await createBookingRequest(finalEventId, finalServiceId, trimmedMessage);
      navigate("/bookings");
    } catch (err) {
      setError(err.message || "Failed to send booking request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {(isProvider || isOrganizer) && (
        <div className="space-y-2">
          <Label htmlFor={selectionInputId}>{selectionLabel}</Label>
          <Select
            value={selectedId}
            onValueChange={value => {
              setSelectedId(value);
              setError("");
            }}
            disabled={loading || items.length === 0}
            required
          >
            <SelectTrigger id={selectionInputId} className="w-full">
              <SelectValue placeholder={isProvider ? "Choose a service" : "Choose an event"} />
            </SelectTrigger>
            <SelectContent>
              {items.map(item => (
                <SelectItem key={item.id} value={item.id}>
                  {isProvider ? item.name : item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {isProvider
                ? "No active services are available."
                : "You don't have any events available."}
            </p>
          )}
        </div>
      )}

      {/*booking request msg*/}
      <div className="space-y-2">
        <Label htmlFor="message">
          {isProvider
            ? "Message to organizer"
            : "Message to provider"}
        </Label>

        <Textarea
          id="message"
          value={message}
          onChange={event => {
            setMessage(event.target.value);
            setError("");
          }}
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

      {/*error msg*/}
      {existingBooking && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {duplicateMessage}
        </div>
      )}
      {error && error !== duplicateMessage && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {/*submit button*/}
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
