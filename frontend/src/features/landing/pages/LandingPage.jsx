import LandingNavbar from "../components/LandingNavbar";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import EventCategories from "../components/EventCategories";
import HowItWorks from "../components/HowItWorks";
import UserRolesSection from "../components/UserRolesSection";
import LandingFooter from "../components/LandingFooter";

import "../landing.css";

export default function LandingPage() {
    return (
        <div className="landing-page">

            <LandingNavbar />

            <main className="!block !min-h-0 w-full">

                <HeroSection />

                <FeaturesSection />

                <EventCategories />

                <HowItWorks />

                <UserRolesSection />

            </main>
            <LandingFooter />
        </div>
    );
}