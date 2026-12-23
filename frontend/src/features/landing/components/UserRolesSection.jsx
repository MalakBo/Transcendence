import { Link } from "react-router-dom";
import { CircleCheck, ArrowRight } from "lucide-react";

const roles = [
    {
        name: "For Organizers",
        title: "Turn Your Ideas into Experiences",
        description:
            "Everything you need to find the right professionals and bring your next event to life.",
        image: "/images/landing/organizer-photo.jpg",
        imageAlt: "Two women setting a table for an outdoor party",
        benefits: [
            "Discover talented providers",
            "Create and publish events",
            "Manage your booking requests"
        ],
        buttonText: "Start Planning",
        buttonClass: "landing-btn-primary"
    },
    {
        name: "For Providers",
        title: "Let Your Talent Be Discovered",
        description:
            "Showcase your expertise, connect with organizers and discover new business opportunities.",
        image: "/images/landing/provider-photo.jpg",
        imageAlt: "A smiling florist arranging bouquets in a flower shop",
        benefits: [
            "Showcase your services and connect with organizers",
            "Discover upcoming events",
            "Connect with potential clients"
        ],
        buttonText: "Grow Your Business",
        buttonClass: "landing-btn-primary"
    }
];

export default function UserRolesSection() {
    return (
        <section id="providers" className="landing-container landing-roles">
            <div className="landing-section-heading">
                <p className="landing-section-label">
                    Two roles, one platform
                </p>
                <h2 className="landing-section-title">
                    A Place for Everyone
                </h2>
                <p className="landing-section-description">
                    Whether you are planning an event or
                    making one possible, there is a place
                    for you at Event Meet.
                </p>
            </div>
            <div className="landing-roles-grid">
                {roles.map((role) => (
                    <article key={role.name} className="landing-role-card">
                        <div className="landing-role-image">
                            <img src={role.image} alt={role.imageAlt} loading="lazy" />
                        </div>
                            <div className="landing-role-content">
                                <p className="landing-role-label">
                                    {role.name}
                                </p>
                                <h3 className="landing-role-title">
                                    {role.title}
                                </h3>
                                <p className="landing-role-description">
                                    {role.description}
                                </p>
                                <ul className="landing-role-benefits">
                                    {role.benefits.map((benefit) => (
                                        <li key={benefit}>
                                            <CircleCheck className="size-5 shrink-0" />
                                            <span>
                                                {benefit}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="landing-role-action">
                                    <Link to="/profile/signup" className={role.buttonClass}>
                                        {role.buttonText}
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            </div>
                    </article>
                ))}
            </div>
        </section>
    );
}