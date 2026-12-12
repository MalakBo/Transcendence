import { Link } from "react-router-dom";
import { ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import LegalLinks from "./LegalLinks";
export default function LegalPageLayout({
    title,
    description,
    icon: Icon,
    sections,
}) {
    return (
        <div className="min-h-screen bg-[#faf6f1] text-foreground">

            {/* Header */}
            <header className="border-b border-[#e5ddd5] bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">

                    <Link
                        to="/"
                        className="flex items-center gap-2 text-xl font-semibold text-[#65152D]"
                    >
                        <Zap className="size-7" />
                        EventMatch
                    </Link>

                    <Button asChild variant="outline">
                        <Link to="/">
                            <ArrowLeft className="size-4" />
                            Back to home
                        </Link>
                    </Button>

                </div>
            </header>

            {/* Page content */}
            <section className="mx-auto max-w-6xl px-6 py-12">

                <div className="mb-10">
                    <Icon
                        className="mb-4 size-10 text-[#65152D]"
                        aria-hidden="true"
                    />

                    <h1 className="!font-serif text-4xl font-semibold !text-[#65152D]">
                        {title}
                    </h1>

                    <p className="mt-4 text-muted-foreground">
                        {description}
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">

                    {/* Table of contents */}
                    <aside className="h-fit rounded-xl border bg-white p-5 lg:sticky lg:top-6">
                        <h2 className="mb-4 text-lg font-semibold">
                            Contents
                        </h2>

                        <nav
                            aria-label="Table of contents"
                            className="flex flex-col gap-3"
                        >
                            {sections.map((section, index) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="text-sm text-muted-foreground hover:!text-[#65152D] hover:underline"
                                >
                                    {index + 1}. {section.title}
                                </a>
                            ))}
                        </nav>
                    </aside>

                    {/* Legal sections */}
                    <article className="rounded-xl border bg-white p-6 sm:p-10">
                        {sections.map((section, index) => (
                            <section
                                key={section.id}
                                id={section.id}
                                className="mb-8 scroll-mt-8 border-b pb-8 last:mb-0 last:border-0 last:pb-0"
                            >
                                <h2 className="mb-4 text-xl font-semibold !text-[#65152D]">
                                    {index + 1}. {section.title}
                                </h2>

                                <div className="space-y-3 leading-7 text-muted-foreground">
                                    {section.paragraphs.map((paragraph, i) => (
                                        <p key={i}>
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </article>

                </div>
            </section>

            {/* Legal page footer */}
            <footer className="border-t bg-white px-6 py-6">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">

                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} EventMatch
                    </p>
                    
                    <LegalLinks className="text-[#65152D]" />

                    {/* <nav
                        aria-label="Legal navigation"
                        className="flex flex-wrap gap-6 text-sm"
                    >
                        <Link
                            to="/privacy-policy"
                            className="hover:underline"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            to="/terms-of-service"
                            className="hover:underline"
                        >
                            Terms of Service
                        </Link>
                    </nav> */}

                </div>
            </footer>

        </div>
    );
}