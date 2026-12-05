
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBookingRequest } from "../services/bookingServices.js";

export default function BookingRequestForm({
  role = "PROVIDER",
  eventId,
  providerServiceId,
  services = [],
  events = []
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

  const isSubmitDisabled =
  loading ||
  (!isProvider && !isOrganizer) ||
  !finalEventId ||
  !finalServiceId ||
  !message.trim() ||
  (isProvider && activeServices.length === 0) ||
  (isOrganizer && events.length === 0);

  async function handleSubmit(event) {
  event.preventDefault();
  setError("");

  if (!isProvider && !isOrganizer) {
    setError("You are not authorized to create bookings.");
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
      {isProvider && (
      <div>
        <label
          htmlFor="providerService"
          className="mb-2 block text-sm font-medium"
        >
          Select your service
        </label>

        <select
        id="providerService"
        value={selectedServiceId}
        onChange={(event) => setSelectedServiceId(event.target.value)}
        className="w-full rounded-lg border border-neutral-300 p-3"
        required
      >
      <option value="">Choose a service</option>

      {activeServices.map((service) => (
        <option key={service.id} value={service.id}>
          {service.name}
        </option>
      ))}
    </select>

    {activeServices.length === 0 && (
      <p className="mt-2 text-sm text-neutral-500">
        No active services are available.
      </p>
    )}
  </div>
)}

{isOrganizer && (
  <div>
    <label
      htmlFor="organizerEvent"
      className="mb-2 block text-sm font-medium"
    >
      Select your event
    </label>

    <select
      id="organizerEvent"
      value={selectedEventId}
      onChange={(event) => setSelectedEventId(event.target.value)}
      className="w-full rounded-lg border border-neutral-300 p-3"
      required
    >
      <option value="">Choose an event</option>

      {events.map((event) => (
        <option key={event.id} value={event.id}>
          {event.title}
        </option>
      ))}
    </select>

    {events.length === 0 && (
      <p className="mt-2 text-sm text-neutral-500">
        You don't have any events available.
      </p>
    )}
  </div>
)}

<div>
  <label
    htmlFor="message"
    className="mb-2 block text-sm font-medium"
  >
    {isProvider ? "Message to organizer" : "Message to provider"}
  </label>

  <textarea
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
    className="w-full rounded-lg border border-neutral-300 p-3"
    required
  />
</div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
      type="submit"
      disabled={isSubmitDisabled}
      className="rounded-lg bg-neutral-950 px-6 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Sending..." : "Send Booking Request"}
      </button>
    </form>
  );
}
