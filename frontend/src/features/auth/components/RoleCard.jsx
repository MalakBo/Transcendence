import { ArrowRight } from "lucide-react";
import { Card } from "../../../components/ui/card";

export default function RoleCard({ icon: Icon, title, description, onClick }) {
    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
        }
    };

    return (
        <Card
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={handleKeyDown}
            className="group cursor-pointer gap-3 p-6 text-left ring-border transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground"
        >
            {/* <Icon className="size-6 text-primary group-hover:text-primary-foreground group-focus-visible:text-primary-foreground" /> */}

            <h2>{title}</h2>

            <p className="text-muted-foreground group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
                {description}
            </p>

            <ArrowRight className="size-5 self-end transition-transform group-hover:translate-x-1" />
        </Card>
    );
}