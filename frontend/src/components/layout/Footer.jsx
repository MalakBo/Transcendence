import LegalLinks from "../../features/legal/components/LegalLinks";

export function Footer() {
    return (
        <footer className="border-t border-[#e5ddd5] bg-[#F2E9E6] px-4 py-5">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                    © {new Date().getFullYear()} EventMeet. All rights reserved.
                </p>
                <LegalLinks className="text-[#65152D]" />
            </div>
        </footer>
    );
}
