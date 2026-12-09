import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
    return (
        <section id="home" className="landing-hero">
            <div className="landing-container landing-hero-inner">
                <div className="landing-hero-content">
                    <p className="landing-eyebrow">
                        PLAN • BOOK • CELEBRATE
                    </p>
                    <h1 className="landing-hero-title">
                        Bring Your
                        <span>Events to Life</span>
                    </h1>
                    <p className="landing-hero-description">
                        The all-in-one platform to plan,
                        organize, and book event professionals
                        for every occasion.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <a href="#providers" className="landing-btn-primary">
                            Find Providers
                            <ArrowRight className="size-5" />
                        </a>
                        <Link to="/profile/signup" className="landing-btn-outline">
                            Plan an event
                        </Link>
                    </div>
                </div>
            </div>
            <div className="landing-hero-visual">
                <div className="landing-hero-decoration" />
                <img src="/images/landing/Hero.jpeg" alt="An elegantly decorated outdoor event reception"
                className="landing-hero-image" fetchPriority="high" />
            </div>
        </section>
    );
}