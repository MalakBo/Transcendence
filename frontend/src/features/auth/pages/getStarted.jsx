import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Store } from "lucide-react";
import RoleCard from "../components/RoleCard"


const OPTIONS = [
    {
        value: "ORGANIZER",
        title: "Organizer",
        description: "I plan and manage events.",
        //icon: CalendarDays,
    },
    {
        value: "PROVIDER",
        title: "Provider",
        description: "I offer services for events.",
        //icon: Store,
    },
];

export default function GetStarted() {

    const navigate = useNavigate();
    function chooseRole(role)
    {
        Cookies.set("userRole", role, {
            expires: 1 / 144,  /* because the unity is day => 1 day = 24h * 60min = 1440  */
            sameSite: "lax",
            secure: window.location.protocol === "https:", // false if http + we didnt use true/false because of safari
            path: "/",
        });
        navigate("/profile/signup");
        console.log(role);
    };
    return (
        <main className="flex-col gap-8 px-6">
            <h1 className="text-center">Complete your account as</h1>

            <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
                {OPTIONS.map(({ value, path, ...option }) => (
                    <RoleCard key={value} {...option} onClick={() => chooseRole(value)} />
                ))}
            </div>
        </main>
    );
}
