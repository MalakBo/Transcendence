import { UserRoundPlus, Search, CalendarCheck } from "lucide-react";

const steps = [
    {
        number: "01",
        icon: UserRoundPlus,
        title: "Create an Account",
        description:
            "Join Event Meet as an organizer or service provider."
    },
    {
        number: "02",
        icon: Search,
        title: "Discover & Connect",
        description:
            "Explore professionals, services and exciting event opportunities."
    },
    {
        number: "03",
        icon: CalendarCheck,
        title: "Book & Collaborate",
        description:
            "Send booking requests, communicate and bring your events to life."
    }
];

export default function HowItWorks() {
    return (
        <section id="how-it-works" className="landing-how-it-works">
            <div className="landing-container">
                <div className="landing-section-heading">
                    <p className="landing-section-label">
                        Simple from the start
                    </p>
                    <h2 className="landing-section-title">
                        How Event Meet Works
                    </h2>
                    <p className="landing-section-description">
                        From your first connection to your
                        next great event.
                    </p>
                </div>
                <div className="landing-steps-grid">
                    {steps.map((step) => {
                        const Icon = step.icon;
                        return (
                            <article key={step.number} className="landing-step">
                                <div className="landing-step-icon">
                                    <Icon />
                                </div>
                                <p className="landing-step-number">
                                    Step {step.number}
                                </p>
                                <h3 className="landing-step-title">
                                    {step.title}
                                </h3>
                                <p className="landing-step-description">
                                    {step.description}
                                </p>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}