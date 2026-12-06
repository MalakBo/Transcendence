import { useEffect, useState } from "react";
import {Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, } from "lucide-react";
import { apiRequest } from "../../../services/api";
import ProviderProfileForm from "../components/ProviderProfileForm";
import "../components/provider-dialogs.css";

export default function MyProviderProfilePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadMyProfile() {
            try {
                const response = await apiRequest("/api/providers/me");
                if(cancelled)
                    return;
                if(response.data) {
                    navigate(`/providers/${response.data.id}`, {
                        replace: true,
                    });
                } else {
                    setLoading(false);
                }
            } catch (err) {
                if(!cancelled) {
                    setError(err.message || "Failed to load your provider profile.");
                    setLoading(false);
                }
            }
        }
        loadMyProfile();
        return () => {
            cancelled = true;
        };
    }, [navigate]);
    return (
        <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-4 py-8 sm:px-8 sm:py-12">
            <div className="mx-auto max-w-2xl">
                <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium !text-[#65152D] transition hover:opacity-70">
                    <ArrowLeft size={16} />
                    Back to home
                </Link>
                {loading && (
                    <p className="text-neutral-500"> Loading your provider profile...</p>
                )}
                {!loading && error && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <div className="mb-8 text-center">

                            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full border border-[#DED0D3] bg-white text-[#65152D]">
                                <Building2 className="size-8 stroke-[1.4]" />
                            </div>

                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] !text-[#65152D]">
                                Welcome to EventMatch
                            </p>

                            <h1 className="!font-serif !text-3xl !font-normal !text-[#65152D] sm:!text-4xl">
                                Create your business profile
                            </h1>

                            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                                Introduce your business, showcase your expertise
                                and connect with event organizers.
                            </p>

                        </div>

                        <section className="rounded-2xl border border-[#DED0D3] bg-white p-6 shadow-sm sm:p-8">

                            <div className="mb-6 border-b border-[#EEE5E7] pb-5">
                                <h2 className="provider-display !text-2xl">
                                    Business information
                                </h2>

                                <p className="mt-2 text-sm text-neutral-500">
                                    Tell us a little about your business.
                                    Fields marked with * are required.
                                </p>
                            </div>

                            <ProviderProfileForm
                                showHeading={false}
                                onProfileCreated={(newProfile) => {
                                    navigate(`/providers/${newProfile.id}`, {
                                        replace: true,
                                    });
                                }}
                            />

                        </section>

                        <p className="mt-5 text-center text-xs text-neutral-500">
                            You can update your business information and add
                            your services and photographs at any time.
                        </p>
                    </>
                )}

            </div>
        </main>
    );
}