
import { useParams, Link } from "react-router-dom";
import BookingRequestForm from "../components/BookingRequestForm.jsx";
import { useState, useEffect } from "react";
import {
  getAvailableServices,
  getBookings
} from "../services/bookingServices.js";
import { getMyEvents } from "../../events/services/eventService.js";
import { useAuth } from "../../../context/AuthContext";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
export default function BookingRequestPage() {
  const { eventId, providerServiceId } = useParams();
  const { user: currentUser } = useAuth();

  const role = currentUser?.role;
  const isProvider = role === "PROVIDER";
  const [services, setServices] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState([]);


    useEffect(() => {
    if (!role) return;

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        if (role === "PROVIDER") {
          const [servicesData, bookingsData] = await Promise.all([
            getAvailableServices(),
            getBookings()
          ]);

          if (!cancelled) {
            setServices(servicesData);
            setBookings(bookingsData.bookings);
          }

        } else if (role === "ORGANIZER") {
          const [eventsData, bookingsData] = await Promise.all([
            getMyEvents(),
            getBookings()
          ]);

          if (!cancelled) {
            setEvents(eventsData);
            setBookings(bookingsData.bookings);
          }

        } else {
          throw new Error(
            "You are not authorized to create bookings."
          );
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Failed to load booking information."
          );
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
  }, [role, currentUser?.id, eventId, providerServiceId]);

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">

      {/* Back navigation */}
      <Button
        asChild
        variant="ghost"
        className="mb-6"
      >
        <Link to={isProvider ? "/events" : "/services"}>
          <ArrowLeft className="size-4" />
          {isProvider ? "Back to Events" : "Back to Services"}
        </Link>
      </Button>

      {/* Booking request card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Send Booking Request
          </CardTitle>

          <CardDescription>
            {isProvider
              ? "Select your service and write a message to the event organizer."
              : "Select your event and write a message to the service provider."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div
              className="space-y-6"
              role="status"
              aria-label="Loading booking information"
            >
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>

              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-28 w-full" />
              </div>

              <Skeleton className="h-10 w-44" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {error}
            </div>
          ) : (
            <BookingRequestForm
              role={role}
              eventId={eventId}
              providerServiceId={providerServiceId}
              services={services}
              events={events}
              bookings={bookings}
            />
          )}
        </CardContent>
      </Card>
    </section>
  );
}