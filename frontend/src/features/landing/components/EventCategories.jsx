import { Heart, Cake, BriefcaseBusiness, Presentation } from "lucide-react";

const categories = [
    {
        name: "Weddings",
        icon: Heart,
        image: "/images/events/wedding.jpeg"
    },
    {
        name: "Birthdays",
        icon: Cake,
        image: "/images/events/birthday.jpeg"
    },
    {
        name: "Corporate Events",
        icon: BriefcaseBusiness,
        image: "/images/events/corporate.jpeg"
    },
    {
        name: "Conferences",
        icon: Presentation,
        image: "/images/events/conference.jpeg"
    }
];

export default function EventCategories() {
    return (
        <section id="events" className="landing-container landing-categories">
            <div className="landing-section-heading">
                <p className="landing-section-label">
                    Explore by event type
                </p>
                <h2 className="landing-section-title">
                    Plan Any Kind of Event
                </h2>
            </div>
            <div className="landing-categories-grid">
                {categories.map((category) => {
                    const Icon = category.icon;

                    return (
                        <article key={category.name} className="landing-category-card">
                            <div className="landing-category-image">
                                <img src={category.image} alt={category.name} loading="lazy"/>
                            </div>
                            <div className="landing-category-content">
                                <Icon className="landing-category-icon" />
                                <h3 className="landing-category-name">
                                    {category.name}
                                </h3>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}