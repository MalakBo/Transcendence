import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarDays, Mail, CalendarCheck, ArrowRight, ArrowUpRight, Users,
    TrendingUp, CheckCircle2, Lightbulb, Trophy,
} from "lucide-react";

export function OrganizerHome() {
    const navigate = useNavigate();
    // placeholders: replace with your API data later
    const [name] = useState("Organizer");
    const [stats] = useState({ events: 0, pending: 0, confirmed: 0 });
    const [providers] = useState([]);
    const [requests] = useState([]);
    const [insights] = useState({ total: 0, acceptance: "N/A", completed: 0, last7days: 0 });

    const overview = [
        [CalendarDays, stats.events, "My events"],
        [Mail, stats.pending, "Pending requests"],
        [CalendarCheck, stats.confirmed, "Confirmed bookings"],
    ];
    const activity = [
        [Mail, insights.total, "Total requests"],
        [TrendingUp, insights.acceptance, "Acceptance rate"],
        [CheckCircle2, insights.completed, "Completed bookings"],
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
        <div className="min-h-screen w-full bg-[#faf6f1] text-[#1f1b3a]">
            <main className="!block mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">

                {/* Welcome banner */}
                <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#5D1C34] to-[#2a0d18] p-8 text-white sm:p-12">
                    <p className="text-lg">Welcome back,</p>
                    <h1 className="mt-1 font-serif text-4xl font-semibold">{name}</h1>
                    <p className="mt-3 max-w-md text-sm text-white/80">
                        Plan your events, find the right providers, and manage every booking in one place.
                    </p>
                    <button type="button" onClick={() => navigate("/organizer/me")}
                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#5D1C34] hover:bg-[#faf6f1]">
                        View my profile <ArrowUpRight size={16} />
                    </button>
                </section>

                {/* Events overview */}
                <section className="mt-10">
                    <Heading
                        title="Events Overview"
                        subtitle="A quick look at your activity on EventMatch."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {overview.map(([Icon, value, label]) => (
                            <button
                                key={label}
                                type="button"
                                onClick={() => {
                                    if (label === "My events") navigate("/services");
                                    if (label === "Pending requests") navigate("/bookings");
                                    if (label === "Confirmed bookings") navigate("/send");
                                }}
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

                {/* Discover providers */}
                <section>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <Heading title="Discover Providers" subtitle="Find photographers, caterers, decorators and more for your events." />
                        <button type="button" className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline">
                            View all providers <ArrowRight size={16} />
                        </button>
                    </div>
                    {providers.length === 0 ? (
                        <Empty icon={Users} title="No providers yet" text="Recommended providers will appear here." />
                    ) : (
                        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                            {providers.map((p) => (
                                <div key={p.id} className="rounded-xl bg-white p-4 shadow-sm">
                                    <h3 className="font-serif text-base font-semibold">{p.name}</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">{p.category}</p>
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
                        <button type="button" className="flex items-center gap-1 text-sm font-medium text-[#5D1C34] hover:underline">
                            View all requests <ArrowRight size={16} />
                        </button>
                    </div>
                    {requests.length === 0 ? (
                        <Empty icon={Mail} title="No booking requests yet" text="Your latest requests will appear here." />
                    ) : (
                        <div className="mt-5 space-y-3">
                            {requests.map((r) => (
                                <div key={r.id} className="rounded-xl bg-white p-4 shadow-sm">{r.title}</div>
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
                                Your most booked service will appear here once you have booking activity.
                            </p>
                            <p className="flex items-center gap-2">
                                <CalendarDays size={16} className="text-[#5D1C34]" />
                                You have {insights.last7days} booking requests from the last 7 days.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}