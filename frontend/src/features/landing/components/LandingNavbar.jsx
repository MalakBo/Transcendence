import { useState } from "react";
import { Link } from "react-router-dom";
import { Zap, Menu, X} from "lucide-react";

const navigation = [
    { label: "Home", href: "#home" },
    { label: "Providers", href: "#providers" },
    { label: "Events", href: "#events" },
    { label: "How it works", href: "#how-it-works" },
];

export default function LandingNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

    return (
        <header className="landing-navbar">
            <div className="landing-container flex h-20 items-center justify-between gap-6">
                <a href="#home" className="flex items-center gap-2" onClick={closeMenu}>
                    <Zap className="size-8 stroke-[1.6] text-[#65152D]" />
                    <span className="landing-brand"> Event Meet </span>
                </a>
                <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
                    {navigation.map((item) => (
                        <a key={item.label} href={item.href} className="landing-nav-link">
                            {item.label}
                        </a>
                    ))}
                </nav>
                <div className="hidden items-center gap-3 lg:flex">
                    <Link to="/profile/login" className="landing-btn-outline"> Log in </Link>
                    <Link to="/get-started" className="landing-btn-primary"> Get Started </Link>
                </div>
                <button type="button" className="landing-menu-button lg:hidden" 
                aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
                aria-controls="landing-mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? (
                        <X className="size-6" />
                    ) : (
                        <Menu className="size-6" />
                    )}
                </button>
            </div>
            
            {/* Mobile navigation */}
            {menuOpen && (
                <nav id="landing-mobile-menu" aria-label="Mobile navigation" className="landing-mobile-menu lg:hidden">
                    {navigation.map((item) => (
                        <a key={item.label} href={item.href} className="landing-nav-link" onClick={closeMenu}>
                            {item.label}
                        </a>
                    ))}
                    <Link to="/profile/login" className="landing-btn-outline" onClick={closeMenu}>
                        Log in
                    </Link>
                    <Link to="/get-started" className="landing-btn-primary" onClick={closeMenu}>
                        Get started
                    </Link>
                </nav>
            )}
        </header>
    );
}
