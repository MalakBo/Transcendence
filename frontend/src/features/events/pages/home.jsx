import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Mail, CalendarCheck, ArrowRight, ArrowUpRight, ArrowDownLeft, Users,
    TrendingUp, CheckCircle2, Lightbulb, Trophy, Layers
    } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { getMyEvents, getProfile } from "../services/eventService.js";
import { getBookings } from "../../bookings/services/bookingServices.js";
// TODO providers: set your real service file and function, then uncomment
// import { getProviders } from "../../providers/services/providerServices.js";

export function OrganizerHome() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [coverImageUrl, setCoverImageUrl] = useState(null);

    useEffect(() => {
        async function load() {
            try { setEvents(await getMyEvents()); } catch { setEvents([]); }
            try { setBookings((await getBookings()).bookings); } catch { setBookings([]); }
            try { const profile = await getProfile();
                    setCoverImageUrl(profile.coverImageUrl);
            } catch { setCoverImageUrl(null); }
        }
        load();
    }, []);

    // ---- values for every card ----
    const name = user?.name || user?.username || "Organizer";

    const pending = bookings.filter((b) => b.status === "PENDING").length;
    const accepted = bookings.filter((b) => b.status === "ACCEPTED").length;
    const completed = bookings.filter((b) => b.status === "COMPLETED").length;
    const rejected = bookings.filter((b) => b.status === "REJECTED").length;

    const answered = accepted + completed + rejected;
    const acceptance = answered ? `${Math.round(((accepted + completed) / answered) * 100)}%` : "N/A";

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const last7days = bookings.filter((b) => new Date(b.createdAt).getTime() >= weekAgo).length;

    const serviceCounts = {};
    bookings.forEach((b) => {
        if (b.serviceName) serviceCounts[b.serviceName] = (serviceCounts[b.serviceName] || 0) + 1;
    });
    const topService = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0];

    const requests = [...bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    // [icon, number, label, page it opens]
    const overview = [
        [Layers, events.length, "My events", "/organizer/me"],
        [Mail, pending, "Pending requests", "/bookings"],
        [CalendarCheck, accepted, "Confirmed bookings", "/bookings"],
    ];
    const activity = [
        [Mail, bookings.length, "Total requests"],
        [TrendingUp, acceptance, "Acceptance rate"],
        [CheckCircle2, completed, "Completed bookings"],
    ];

    const Heading = ({ title, subtitle }) => (
        <div>
            <h2 className="border-l-4 border-[#5D1C34] pl-3 font-serif text-2xl font-semibold">{title}</h2>
            <p className="mt-1 pl-4 text-sm text-muted-foreground">{subtitle}</p>
        </div>
    );

    const Empty = ({ icon: Icon, title, text }) => (
        <div className="mt-5 grid min-h-40 place-items-center rounded-xl border border-dashed border-[#e0d3c7] bg-white/60 text-center">
            <div>
                <Icon size={26} className="mx-auto text-[#5D1C34]" />
                <p className="mt-3 text-sm font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
            </div>
        </div>
    );
    const Divider = () => <hr className="my-10 border-t border-dashed border-[#e0d3c7]" />;

    return (
        <div className="min-h-screen w-full bg-[#f2e9e6] text-[#1f1b3a]">
            <main className="!block mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">

                {/* Welcome banner */}
                <section
                    className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#5D1C34] to-[#2a0d18] p-8 text-white sm:p-12"
                >
                    {coverImageUrl && (
                        <>
                            <img
                                src={coverImageUrl}
                                alt=""
                                className="absolute inset-0 z-0 h-full w-full object-cover"/>
                            <div className="absolute inset-0 z-0 bg-black/50" />
                        </>
                    )}
                    <div className="relative z-10">
                        <p className="text-lg">Welcome back,</p>
                        <h1 className="mt-1 font-serif text-4xl font-semibold">
                            {name}
                        </h1>
                        <p className="mt-3 max-w-md text-sm text-white/80">
                            Plan your events, find the right providers, and manage every booking in one place.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/organizer/me")}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#5D1C34] hover:bg-[#faf6f1]">
                            View my profile
                            <ArrowUpRight size={16} />
                        </button>
                    </div>
                </section>

                {/* Events overview */}
                <section className="mt-10">
                    <Heading
                        title="Events Overview"
                        subtitle="A quick look at your activity on EventMatch."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {overview.map(([Icon, value, label, path]) => (
                            <button
                                key={label}
                                type="button"
                                onClick={() => navigate(path)}
                                className="flex items-center gap-4 rounded-xl bg-white p-5 text-left shadow-sm transition hover:bg-[#f1dfe5]"
                            >
                                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f1dfe5] text-[#5D1C34]">
                                    <Icon size={20} />
                                </div>

                                <div>
                                    <p className="text-2xl font-semibold">{value}</p>
                                    <p className="text-sm text-muted-foreground">{label}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <Divider />

                
                {/* Discover Services */}
                <section>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <Heading
                            title="Discover Services"
                            subtitle="Explore services offered by providers for your events."/>
                        <button
                            type="button"
                            onClick={() => navigate("/providers")}
                            className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline">
                            View all providers <ArrowRight size={16} />
                        </button>
                    </div>
                    {services.length === 0 ? (
                        <Empty
                            icon={Users}
                            title="No services available yet"
                            text="Provider services will appear here."/>
                        ) : (
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {services.slice(0, 6).map((service) => (
                                <div
                                    key={service.id}
                                    className="rounded-xl bg-white p-5 shadow-sm transition hover:bg-[#f1dfe5]">
                                    <h3 className="font-serif text-lg font-semibold">
                                        {service.name || service.title || "Unnamed Service"}
                                    </h3>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {service.category || service.type || "Service"}
                                    </p>
                                    {service.description && (
                                        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                                            {service.description}
                                        </p>
                                    )}
                                    {service.price != null && (
                                        <p className="mt-3 font-medium text-[#5D1C34]">
                                            {Number(service.price).toLocaleString()} MAD
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <Divider />

                {/* Recent requests */}
                <section>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <Heading title="Recent Requests" subtitle="The latest booking activity for your events." />
                        <button type="button" onClick={() => navigate("/bookings")}
                            className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline">
                            View all requests <ArrowRight size={16} />
                        </button>
                    </div>
                    {requests.length === 0 ? (
                        <Empty icon={Mail} title="No booking requests yet" text="Your latest requests will appear here." />
                    ) : (
                        <div className="mt-5 space-y-3">
                            {requests.map((r) => (
                                <div key={r.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
                                    <div>
                                        <p className="font-medium">{r.eventTitle || "Unknown Event"}</p>
                                        <p className="text-sm text-muted-foreground">{r.serviceName || "Unknown Service"}</p>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        {r.direction === "INCOMING"
                                            ? <ArrowDownLeft size={14} className="text-[#5D1C34]" />
                                            : <ArrowUpRight size={14} className="text-[#5D1C34]" />}
                                        {r.direction === "INCOMING" ? "Incoming" : "Outgoing"} ·{" "}
                                        {new Date(r.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                                    </div>

                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        r.status === "ACCEPTED" || r.status === "COMPLETED" ? "bg-green-100 text-green-700"
                                        : r.status === "PENDING" ? "bg-amber-100 text-amber-700"
                                        : "bg-red-100 text-red-700"
                                    }`}>
                                        {r.status}
                                    </span>

                                    <button type="button" onClick={() => navigate("/bookings")}
                                        className="rounded-lg border border-[#e7d9cc] px-3 py-1.5 text-sm hover:bg-[#faf6f1]">
                                        View details
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <Divider />

                {/* Activity & insights */}
                <section>
                    <Heading title="Activity & Insights" subtitle="Understand your event activity and booking progress." />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {activity.map(([Icon, value, label]) => (
                            <div key={label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
                                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f1dfe5] text-[#5D1C34]">
                                    <Icon size={20} />
                                </div>
                                <div>
                                    <p className="text-2xl font-semibold">{value}</p>
                                    <p className="text-sm text-muted-foreground">{label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
                        <p className="flex items-center gap-2 font-medium">
                            <Lightbulb size={18} className="text-[#5D1C34]" /> Your insights
                        </p>
                        <div className="mt-3 space-y-2 border-t border-[#efe6dc] pt-3 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                                <Trophy size={16} className="text-[#5D1C34]" />
                                {topService
                                    ? `Your most requested service is ${topService[0]} (${topService[1]} requests).`
                                    : "Your most booked service will appear here once you have booking activity."}
                            </p>
                            <p className="flex items-center gap-2">
                                <CalendarDays size={16} className="text-[#5D1C34]" />
                                You have {last7days} booking requests from the last 7 days.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}