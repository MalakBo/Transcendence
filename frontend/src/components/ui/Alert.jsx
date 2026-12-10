import { CircleAlert } from "lucide-react";

export function Alert({ children }) {
    return (
        <div className="em-alert">
            <CircleAlert size={18} />
            {children}
        </div>
    );
}
