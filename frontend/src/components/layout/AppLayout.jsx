import { Outlet } from "react-router-dom";
import { Navbar } from "./navbar";
//presence status
import { PresenceProvider } from "../../features/presence/context/PresenceContext";


export function AppLayout() {
    return (
        //presence status
        <PresenceProvider>
        <div className="flex min-h-screen flex-col bg-[#F2E9E6]">

            <Navbar />

            <div className="mx-auto w-full max-w-6xl flex-1 bg-[#F2E9E6] px-4 py-4">
                <Outlet />
            </div>

        </div> 
        </PresenceProvider>
    );
}