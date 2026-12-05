
import { useParams, Link } from "react-router-dom";
import BookingRequestForm from "../components/BookingRequestForm.jsx";
import { useState, useEffect } from "react";
import { getAvailableServices } from "../services/bookingServices.js";
import { getMyEvents } from "../../events/services/eventService.js";
import { useAuth } from "../../../context/AuthContext";
export default function BookingRequestPage() {
  const { eventId, providerServiceId } = useParams();
  const { user: currentUser } = useAuth();

  const role = currentUser?.role;
  const isProvider = role === "PROVIDER";
  const isOrganizer = role === "ORGANIZER";
  const [services, setServices] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

//   useEffect(() => {
//     async function loadServices() {
//         try {
//             const data = await getAvailableServices();
//             setServices(data);
//         } catch (err) {
//             setError(err.message);
//         } finally {
//             setLoading(false);
//         }
//     }

//     loadServices();
// }, []);
useEffect(() => {
  if (!role) return;

  let cancelled = false;

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      if (role === "PROVIDER") {
        const data = await getAvailableServices();

        if (!cancelled) {
          setServices(data);
        }
      } else if (role === "ORGANIZER") {
        const data = await getMyEvents();

        if (!cancelled) {
          setEvents(data);
        }
      } else {
        throw new Error("You are not authorized to create bookings.");
      }
    } catch (err) {
      if (!cancelled) {
        setError(err.message || "Failed to load booking information.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadData();

  return () => {
    cancelled = true;
  };
}, [role]);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link
        to={isProvider ? "/events" : "/services"}
        className="mb-6 inline-block text-sm text-neutral-600 hover:text-neutral-950"
      >
        {isProvider ? "← Back to Events" : "← Back to Services"}
      </Link>

      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-2xl font-bold text-neutral-950">
          Send Booking Request
        </h1>

        <p className="mb-8 text-sm text-neutral-600">
          {isProvider
            ? "Select your service and write a message to the event organizer."
            : "Select your event and write a message to the service provider."}
        </p>

        {loading ? (
          <p>
          {isProvider
            ? "Loading available services..."
            : "Loading your events..."}
          </p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (

       <BookingRequestForm
        role={role}
        eventId={eventId}
        providerServiceId={providerServiceId}
        services={services}
        events={events}
        />
      )}

        {/* <BookingRequestForm eventId={eventId} /> */}
      </div>
    </main>
  );
}
