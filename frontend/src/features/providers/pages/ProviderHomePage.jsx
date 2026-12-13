import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Layers, Mail, CalendarCheck, CalendarDays, MapPin, Wallet, Calendar, UserRound, } from "lucide-react";
import { apiRequest, getImageUrl } from "@/services/api";
import { Button } from "@/components/ui/button";
import "../components/provider-dialogs.css";
import ProviderInsights from "../../analytics/components/ProviderInsights";

function getItems(response, key) {
    const items =
        response?.data?.[key] ??
        response?.[key] ??
        response?.data ??
        response;

    return Array.isArray(items) ? items : [];
}

function formatDate(value) {
    if (!value) {
        return "Date unavailable";
    }

const date = new Date(value);

if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
}
return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}
function OverviewCard({ icon: Icon, title, value, to }) {
    return (
        <Link
            to={to}
            className="group flex items-center gap-4 rounded-xl border border-[#ded0d3] bg-white p-5 transition hover:border-[#65152d] hover:shadow-sm"
        >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#f7eff2] text-[#65152d]">
                <Icon className="size-6 stroke-[1.6]" />
            </div>

            <div className="flex-1">
                <p className="!font-serif text-3xl text-[#65152d]">
                    {value}
                </p>

                <p className="mt-1 text-sm text-neutral-600">
                    {title}
                </p>
            </div>

            <ArrowRight className="size-4 text-[#65152d] transition-transform group-hover:translate-x-1" />
        </Link>
    );
}
function HomeEventCard({ event }) {
    const imageUrl = getImageUrl(
        event.images?.find(
            (image) => typeof image === "string" && image.trim()) || 
        event.coverUrl ||
        event.imageUrl
    );
    return (
        <article className="overflow-hidden rounded-xl border border-[#ded0d3] bg-white transition hover:shadow-md">

            <div className="relative aspect-video overflow-hidden bg-[#e8dce0]">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-[#65152d]">
                        <CalendarDays className="size-12 stroke-1" />

                        <span className="font-serif text-xl">
                            {event.eventType || "Event"}
                        </span>
                    </div>
                )}
            </div>

            <div className="space-y-3 p-5">
                <h3 className="provider-display !text-xl">
                    {event.title}
                </h3>

                <div className="space-y-2 text-sm text-neutral-600">
                    <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-[#65152d]" />
                        {event.location || "Location unavailable"}
                    </div>

                    <div className="flex items-center gap-2">
                        <Calendar className="size-4 text-[#65152d]" />
                        {formatDate(event.eventDate)}
                    </div>

                    <div className="flex items-center gap-2">
                        <Wallet className="size-4 text-[#65152d]" />

                        {event.budget != null
                            ? `${event.budget} MAD`
                            : "Budget not specified"}
                    </div>
                </div>

                <div className="flex justify-end border-t border-[#eee5e7] pt-4">
                    <Button asChild className="provider-primary">
                        {/* by basma */}
                        <Link to={`/view-event/${event.id}`}>
                            View opportunity
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>
            </div>
        </article>
    );
}
const statusStyles = {
    PENDING: "bg-amber-100 text-amber-800",
    ACCEPTED: "bg-emerald-100 text-emerald-800",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-neutral-100 text-neutral-600",
    COMPLETED: "bg-blue-100 text-blue-800",
};

function RequestRow({ booking, requestsPath }) {
    const statusClass =
        statusStyles[booking.status] ||
        "bg-neutral-100 text-neutral-600";

    return (
        <div className="flex flex-wrap items-center gap-4 border-b border-[#eee5e7] px-5 py-4 last:border-b-0">

            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f7eff2] text-[#65152d]">
                <UserRound className="size-5" />
            </div>

            <div className="min-w-[150px] flex-1">
                <p className="font-semibold text-[#34242a]">
                    {booking.eventTitle || "Event booking"}
                </p>

                <p className="mt-1 text-sm text-neutral-500">
                    {booking.serviceName || "Service"}
                </p>
            </div>

            <span className={`rounded-md px-3 py-1.5 text-xs font-medium ${statusClass}`}>
                {booking.status === "ACCEPTED"
                    ? "Confirmed"
                    : booking.status}
            </span>

            <Link
                to={requestsPath}
                className="flex items-center gap-2 text-sm font-medium !text-[#65152d]"
            >
                View requests
                <ArrowRight className="size-4" />
            </Link>
        </div>
    );
}

export default function ProviderHomePage({
    eventsPath = "/events",
    requestsPath = "/bookings",
    profileSetupPath = "/providers/me",
}) {
    const [provider, setProvider] = useState(null);
    const [services, setServices] = useState([]);
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadDashboard() {
            try {
                const profileResponse = await apiRequest(
                    "/api/providers/me"
                );

                const profile = profileResponse.data;

                if (cancelled) {
                    return;
                }

                setProvider(profile);

                const serviceRequest = profile
                    ? apiRequest(
                        `/api/providers/${profile.id}/services`
                    )
                    : Promise.resolve({ data: [] });

                const [
                    serviceResponse,
                    eventResponse,
                    bookingResponse,
                ] = await Promise.all([
                    serviceRequest,
                    apiRequest("/api/events"),
                    apiRequest("/api/bookings"),
                ]);

                if (cancelled) {
                    return;
                }

                setServices(getItems(serviceResponse, "services"));
                setEvents(getItems(eventResponse, "events"));
                setBookings(getItems(bookingResponse, "bookings"));

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Failed to load dashboard."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            cancelled = true;
        };
    }, []);

    const activeServices = services.filter(
        (service) => service.isActive !== false
    );

    const pendingBookings = bookings.filter(
        (booking) => booking.status === "PENDING"
    );

    const confirmedBookings = bookings.filter(
        (booking) => booking.status === "ACCEPTED"
    );

    const upcomingEvents = events
        .filter((event) => {
            return (
                new Date(event.eventDate).getTime() >= Date.now()
            );
        })
        .sort(
            (a, b) =>
                new Date(a.eventDate) - new Date(b.eventDate)
        )
        .slice(0, 3);

    const recentBookings = [...bookings]
        .sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 3);

    const profilePath = provider
        ? `/providers/${provider.id}`
        : profileSetupPath;

    const coverUrl = getImageUrl(provider?.coverUrl);

    if (loading) {
        return (
            <div className="py-20 text-center text-neutral-500">
                Loading your dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >
                {error}
            </div>
        );
    }

    return (
        <div className="provider-page min-h-screen w-full bg-background pb-10">

            {/* Welcome banner */}

            <section className="relative flex min-h-[280px] items-center overflow-hidden rounded-2xl bg-[#65152d]">

                {coverUrl && (
                    <img
                        src={coverUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                )}

                <div className="absolute inset-0 bg-gradient-to-r from-[#350b19]/95 via-[#350b19]/65 to-transparent" />

                <div className="relative z-10 max-w-xl p-7 sm:p-10 lg:p-12">
                    <p className="font-serif text-2xl !text-[#ead6dc]">
                        Welcome back,
                    </p>

                    <h1 className="mt-2 break-words !font-serif !text-3xl !text-white sm:!text-4xl">
                        {provider?.businessName || "EventMatch provider"}
                    </h1>

                    <p className="mt-4 max-w-md text-sm leading-7 text-[#f4e7eb] sm:text-base">
                        Grow your business, discover new event
                        opportunities, and manage your bookings
                        in one place.
                    </p>

                    <Button
                        asChild
                        className="mt-6 bg-white !text-[#65152d] hover:bg-[#f7eff2]"
                    >
                        <Link to={profilePath}>
                            {provider
                                ? "View my profile"
                                : "Complete your profile"}

                            <ArrowUpRight className="size-4" />
                        </Link>
                    </Button>
                </div>
            </section>

            <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6">

                {/* Business Overview */}

                <section>
                    <h2 className="provider-display !text-2xl sm:!text-3xl">
                        Business Overview
                    </h2>

                    <p className="mt-2 text-sm text-neutral-600">
                        A quick look at your activity on EventMatch.
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">

                        <OverviewCard
                            icon={Layers}
                            title="Active services"
                            value={activeServices.length}
                            to={profilePath}
                        />

                        <OverviewCard
                            icon={Mail}
                            title="Pending requests"
                            value={pendingBookings.length}
                            to={requestsPath}
                        />

                        <OverviewCard
                            icon={CalendarCheck}
                            title="Confirmed bookings"
                            value={confirmedBookings.length}
                            to={requestsPath}
                        />

                    </div>
                </section>

                {/* Discover Events */}

                <section className="border-t border-[#d9cbc8] pt-7">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="provider-display !text-2xl sm:!text-3xl">
                                Discover Events
                            </h2>

                            <p className="mt-2 text-sm text-neutral-600">
                                Find upcoming opportunities for your business.
                            </p>
                        </div>

                        <Link
                            to={eventsPath}
                            className="flex items-center gap-2 text-sm font-medium !text-[#65152d]"
                        >
                            View all events
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {upcomingEvents.length > 0 ? (
                        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {upcomingEvents.map((event) => (
                                <HomeEventCard
                                    key={event.id}
                                    event={event}/>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-5 rounded-xl border border-dashed border-[#cdb9bf] bg-white/40 p-10 text-center">
                            <CalendarDays className="mx-auto mb-3 size-8 text-[#65152d]" />

                            <p className="font-medium">
                                No upcoming events yet
                            </p>

                            <p className="mt-2 text-sm text-neutral-500">
                                New opportunities will appear here.
                            </p>
                        </div>
                    )}

                </section>

                {/* Recent Requests */}

                <section className="border-t border-[#d9cbc8] pt-7">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="provider-display !text-2xl sm:!text-3xl">
                                Recent Requests
                            </h2>

                            <p className="mt-2 text-sm text-neutral-600">
                                The latest booking activity for your services.
                            </p>
                        </div>

                        <Link
                            to={requestsPath}
                            className="flex items-center gap-2 text-sm font-medium !text-[#65152d]"
                        >
                            View all requests
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {recentBookings.length > 0 ? (
                        <div className="mt-5 overflow-hidden rounded-xl border border-[#ded0d3] bg-white">
                            {recentBookings.map((booking) => (
                                <RequestRow
                                    key={booking.id}
                                    booking={booking}
                                    requestsPath={requestsPath}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="mt-5 rounded-xl border border-dashed border-[#cdb9bf] bg-white/40 p-10 text-center">
                            <Mail className="mx-auto mb-3 size-8 text-[#65152d]" />

                            <p className="font-medium">
                                No booking requests yet
                            </p>

                            <p className="mt-2 text-sm text-neutral-500">
                                Your latest requests will appear here.
                            </p>
                        </div>
                    )}

                </section>
                <ProviderInsights bookings={bookings} />
            </div>
        </div>
    );
}