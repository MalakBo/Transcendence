import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/button";

export function getInitials(name = "")
{
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export function IconLink({ to, label, icon: Icon })
{
    return (
        <Button asChild variant="ghost" size="icon" aria-label={label} title={label}>
            <Link to={to}>
                <Icon className="size-5" />
            </Link>
        </Button>
    );
}

export function Page({ title, action, children })
{
    return (
        <div className="mx-auto mb-auto w-full max-w-5xl px-4 py-8">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {action}
            </div>
            {children}
        </div>
    );
}