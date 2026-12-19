import { Link } from "react-router-dom";

export default function LegalLinks({ className = "" }) {
    return (
        <nav
            aria-label="Legal navigation"
            className={`flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm ${className}`}
        >
            <Link
                to="/privacy-policy"
                className="hover:underline"
            >
                Privacy Policy
            </Link>

            <Link
                to="/terms-of-service"
                className="hover:underline"
            >
                Terms of Service
            </Link>
        </nav>
    );
}