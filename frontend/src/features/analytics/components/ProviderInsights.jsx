import { Mail,  CircleCheck, Clock, TrendingUp, CalendarDays } from "lucide-react";

function InsightCard({ icon: Icon, title, value }) {
    return (
        <div className="flex items-center gap-4 rounded-xl border border-[#DED0D3] bg-white p-5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#F7EFF2] text-[#65152D]">
                <Icon className="size-6" />
            </div>

            <div>
                <p className="!font-serif text-3xl text-[#65152D]">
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
    const total = bookings.length;

    const accepted = bookings.filter(
        (booking) => booking.status === "ACCEPTED"
    ).length;

    const pending = bookings.filter(
        (booking) => booking.status === "PENDING"
    ).length;

    const rejected = bookings.filter(
        (booking) => booking.status === "REJECTED"
    ).length;

    // Acceptance rate
    const decided = accepted + rejected;
    
    let acceptanceRate = "N/A";
    
    if (decided > 0) {
        acceptanceRate = Math.round(accepted / decided * 100) + "%";
    }

    // Incoming requests during the last seven days
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

    const recentRequests = bookings.filter((booking) => {
        const date = new Date(booking.createdAt).getTime();

        return (
            booking.direction === "INCOMING" &&
            date >= sevenDaysAgo &&
            date <= now
        );
    }).length;

    // Monthly activity
    const today = new Date();
    const activity = [];
    let maximum = 1;

    for (let i = 5; i >= 0; i--) {
        const month = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        let count = 0;

        for (const booking of bookings) {
            const date = new Date(booking.createdAt);

            if (
                date.getMonth() === month.getMonth() &&
                date.getFullYear() === month.getFullYear()
            ) {
                count++;
            }
        }

        if (count > maximum) {
            maximum = count;
        }

        activity.push({
            month: month.toLocaleString("en", { month: "short" }),
            count,
        });
    }

    return (
        <section>
            <h2 className="provider-display !text-2xl sm:!text-3xl">
                Activity & Insights
            </h2>

            <p className="mt-2 text-sm text-neutral-600">
                Track your booking activity and performance.
            </p>

            {/* Statistics */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <InsightCard
                    icon={Mail}
                    title="Total requests"
                    value={total}
                />

                <InsightCard
                    icon={CircleCheck}
                    title="Accepted bookings"
                    value={accepted}
                />

                <InsightCard
                    icon={Clock}
                    title="Pending requests"
                    value={pending}
                />

                <InsightCard
                    icon={TrendingUp}
                    title="Acceptance rate"
                    value={acceptanceRate}
                />
            </div>

            {/* Monthly activity */}
            <div className="mt-5 rounded-xl border border-[#DED0D3] bg-white p-5">
                <h3 className="font-semibold text-[#34242A]">
                    Booking activity
                </h3>

                <p className="mt-1 text-sm text-neutral-500">
                    Requests over the last six months
                </p>

                <div className="mt-6 flex items-end justify-between gap-3">
                    {activity.map((item) => (
                        <div
                            key={item.month}
                            className="flex flex-1 flex-col items-center gap-2"
                        >
                            <span className="text-sm font-semibold text-[#65152D]">
                                {item.count}
                            </span>

                            <div className="flex h-28 w-full max-w-12 items-end rounded-lg bg-[#F7EFF2]">
                                <div
                                    className="w-full rounded-lg bg-[#65152D]"
                                    style={{
                                        height: `${item.count / maximum * 100}%`,
                                    }}
                                />
                            </div>

                            <span className="text-xs text-neutral-500">
                                {item.month}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent activity */}
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F7EFF2] p-4">
                <CalendarDays className="size-5 shrink-0 text-[#65152D]" />

                <p className="text-sm text-[#48343D]">
                    Requests received in the last 7 days:
                    <strong> {recentRequests}</strong>
                </p>
            </div>
        </section>
    );
}