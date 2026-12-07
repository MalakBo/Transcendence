import { CalendarDays, BadgeCheck, Zap } from "lucide-react";

const features = [
    {
        icon: CalendarDays,
        title: "All Event Types",
        description: "Weddings, birthdays, corporate events and more."
    },
    {
        icon: BadgeCheck,
        title: "Discover Providers",
        description: "Find the right professionals for your occasion."
    },
    {
        icon: Zap,
        title: "Simple Booking",
        description: "Request, chat and manage your bookings easily."
    }
];

export default function FeaturesSection() {
    return (
        <section className="landing-features landing-container" aria-label="Platform benefits">
            <div className="landing-features-panel">
                {features.map((feature) => {
                    const Icon = feature.icon;

                    return (
                        <div key={feature.title} className="landing-feature">
                            <Icon className="landing-feature-icon" />
                            <div>
                                <h3 className="landing-feature-title">
                                    {feature.title}
                                </h3>
                                <p className="landing-feature-description">
                                    {feature.description}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}