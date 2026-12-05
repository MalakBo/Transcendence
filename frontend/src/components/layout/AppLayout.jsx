import { Outlet } from "react-router-dom";
import { Navbar } from "./navbar";

export function AppLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-background">

            <Navbar />

            <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-4">
                <Outlet />
            </div>

        </div>
    );
}