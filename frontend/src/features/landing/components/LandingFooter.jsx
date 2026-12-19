import { Zap } from "lucide-react";
// by basma
import { Link } from "react-router-dom";
export default function LandingFooter() {
    return (
        <footer className="landing-footer">

            <div className="landing-container">

                <div className="landing-footer-top">

                    <a
                        href="#home"
                        className="landing-footer-brand"
                    >
                        <Zap className="size-7 stroke-[1.6]" />

                        <span>Event Meet</span>
                    </a>

                    <nav
                        className="landing-footer-links"
                        aria-label="Footer navigation"
                    >
                        <a href="#home">Home</a>

                        <a href="#events">Events</a>

                        <a href="#how-it-works">
                            How it works
                        </a>
                        {/* by basma */}
                        <Link to="/privacy-policy">
                            Privacy Policy
                        </Link>
                        <Link to="/terms-of-service">
                            Terms of Service
                        </Link>
                    </nav>

                </div>

                <div className="landing-footer-bottom">

                    <p>
                        © {new Date().getFullYear()} Event Meet.
                        All rights reserved.
                    </p>

                </div>

            </div>

        </footer>
    );
}