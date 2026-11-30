import { Outlet } from "react-router-dom";
import { Navbar } from "./navbar";

export function AppLayout() {
    return (
        <>
            <Navbar />
            <main className="mx-auto max-w-6xl p-4">
                <Outlet />
            </main>
        </>
    );
}