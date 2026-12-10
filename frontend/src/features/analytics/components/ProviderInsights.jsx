import { Mail, TrendingUp, CircleCheck, Lightbulb, Trophy, CalendarDays, } from "lucide-react";

function InsightCard({ icon: Icon, title, value }) {
    return (
        <div className="flex items-center gap-4 rounded-xl border border-[#ded0d3] bg-white p-5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#f7eff2] text-[#65152d]">
                <Icon className="size-6 stroke-[1.6]" />
            </div>
            <div>
                <p className="!font-serif text-3xl text-[#65152d]">
                    {value}
                </p>
                <p className="mt-1 text-sm text-neutral-600">
                    {title}
                </p>
            </div>
        </div>
    );
}

export default function ProviderInsights({ bookings = [] }) {
    const totalBookings = bookings.length;
    const acceptedBookings = bookings.filter(
        (booking) => booking.status === "ACCEPTED"
    ).length;

    const completedBookings = bookings.filter(
        (booking) => booking.status === "COMPLETED"
    ).length;

     const rejectedBookings = bookings.filter(
        (booking) => booking.status === "REJECTED"
    ).length;

    const successfulBookings =
        acceptedBookings + completedBookings;
    
    const decidedBookings =
        successfulBookings + rejectedBookings;
    let acceptanceRate = "N/A";

    if (decidedBookings > 0) {
        acceptanceRate = `${Math.round(
            (successfulBookings / decidedBookings) * 100
        )}%`;
    }
    // Booking requests created during the last 7 days
    const now = Date.now();

    const sevenDaysAgo =
        now - 7 * 24 * 60 * 60 * 1000;
    const recentRequests = bookings.filter((booking) => {
        const createdAt = new Date(booking.createdAt).getTime();
        return createdAt >= sevenDaysAgo && createdAt <= now;
    }).length;

    // Count booking requests for each service

    const serviceCounts = new Map();

    bookings.forEach((booking) => {
        const serviceName = booking.serviceName;

        if (serviceName) {
            const currentCount =
                serviceCounts.get(serviceName) || 0;

            serviceCounts.set(serviceName, currentCount + 1);
        }
    });

    const sortedServices = [...serviceCounts.entries()].sort(
        (a, b) => b[1] - a[1]
    );

    const mostRequestedService =
        sortedServices.length > 0
            ? sortedServices[0][0]
            : null;
    

    return (
        <section className="border-t border-[#d9cbc8] pt-7">
            <h2 className="provider-display !text-2xl sm:!text-3xl">
                Activity & Insights
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
                Understand your business performance and booking activity.
            </p>

            {/* Analytics cards */}

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <InsightCard
                    icon={Mail}
                    title="Total requests"
                    value={totalBookings}
                />
                <InsightCard
                    icon={TrendingUp}
                    title="Acceptance rate"
                    value={acceptanceRate}
                />

                <InsightCard
                    icon={CircleCheck}
                    title="Completed bookings"
                    value={completedBookings}
                />
            </div>
            <div className="mt-5 rounded-xl border border-[#ded0d3] bg-white p-5">
                <div className="flex items-center gap-3">
                    <Lightbulb className="size-5 text-[#65152d]" />
                    <h3 className="font-semibold text-[#34242a]">
                        Your insights
                    </h3>
                </div>
                <div className="mt-4 space-y-4 border-t border-[#eee5e7] pt-4">

                    <div className="flex items-center gap-3">

                        <Trophy className="size-5 shrink-0 text-[#65152d]" />

                        <p className="text-sm text-neutral-600">

                            {mostRequestedService ? (
                                <>
                                    <strong>{mostRequestedService}</strong>
                                    {" is your most requested service."}
                                </>
                            ) : (
                                "Your most requested service will appear here once you have booking activity."
                            )}

                        </p>

                    </div>

                    <div className="flex items-center gap-3">

                        <CalendarDays className="size-5 shrink-0 text-[#65152d]" />

                        <p className="text-sm text-neutral-600">
                            You have{" "}
                            <strong>{recentRequests}</strong>
                            {" booking requests from the last 7 days."}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}