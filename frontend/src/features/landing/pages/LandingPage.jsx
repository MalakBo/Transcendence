import LandingNavbar from "../components/LandingNavbar";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import EventCategories from "../components/EventCategories";

import "../landing.css";

export default function LandingPage() {
    return (
        <div className="landing-page">

            <LandingNavbar />

            <main className="!block !min-h-0 w-full">

                <HeroSection />

                <FeaturesSection />

                <EventCategories />

            </main>

        </div>
    );
}