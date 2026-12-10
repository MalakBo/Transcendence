import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export function Logo() {
    return (
        <Link to="/" className="em-logo">
            <Zap size={28} />
            EventMeet
        </Link>
    );
}
