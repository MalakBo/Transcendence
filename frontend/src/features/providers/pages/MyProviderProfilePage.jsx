import { useEffect, useState } from "react";
import {Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "../../../services/api";
import ProviderProfileForm from "../components/ProviderProfileForm";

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
        <main className="!block min-h-screen bg-white px-5 py-10 sm:px-8">
            <div className="mx-auto max-w-2xl">
                <Link to="/providers" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-black">
                    <ArrowLeft size={16} />
                    Back to providers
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
                        <h1 className="mb-3 text-3xl font-bold tracking-tight text-neutral-950">
                            My Provider Profile
                        </h1>
                        <p className="mb-8 text-neutral-500">
                            Create your business profile to start offering services on EventMatch.
                        </p>
                        <section className="rounded-2xl border border-neutral-200 p-7">
                            <ProviderProfileForm onProfileCreated={(newProfile) => {
                                navigate(`/providers/${newProfile.id}`, {
                                    replace: true,
                                });
                            }}
                            />
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}