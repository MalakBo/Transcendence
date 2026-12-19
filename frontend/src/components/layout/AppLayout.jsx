import { Outlet } from "react-router-dom";
import { Navbar } from "./navbar";
import { PresenceProvider } from "../../features/presence/context/PresenceContext";
import LegalLinks from "../../features/legal/components/LegalLinks";

export function AppLayout() {
    return (
        //presence status

        <PresenceProvider>
            <div className="flex min-h-screen flex-col bg-[#F2E9E6]">

                <Navbar />

                <div className="mx-auto w-full max-w-6xl flex-1 bg-[#F2E9E6] px-4 py-4">
                    <Outlet />
                </div>

                <footer className="border-t border-[#e5ddd5] bg-[#F2E9E6] px-4 py-5">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">

                        <p className="text-sm text-muted-foreground">
                            © {new Date().getFullYear()} EventMatch.
                            All rights reserved.
                        </p>

                        <LegalLinks className="text-[#65152D]" />

                    </div>
                </footer>

            </div>
        </PresenceProvider>
    );
}