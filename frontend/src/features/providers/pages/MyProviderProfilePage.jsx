import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "../../../services/api";
import "../components/provider-dialogs.css";

export default function MyProviderProfilePage() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        async function loadMyProfile() {
            try {
                let response = await apiRequest(
                    "/api/providers/me"
                );
                if (cancelled) {
                    return;
                }
                if (!response.data) {
                    response = await apiRequest(
                        "/api/providers/me",
                        {
                            method: "POST",
                        }
                    );
                }
                if (cancelled) {
                    return;
                }
                if (!response.data?.id) {
                    throw new Error(
                        "Invalid provider profile response."
                    );
                }

                navigate(
                    `/providers/${response.data.id}`,
                    {replace: true,});
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message ||
                        "Failed to load your provider profile."
                    );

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
        <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-4 py-8 sm:px-8">

            <div className="mx-auto max-w-6xl">

                <Link
                    to="/provider/home"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium !text-[#65152D]">
                    <ArrowLeft className="size-4" />
                    Back to home
                </Link>

                {loading && (
                    <p
                        role="status"
                        className="text-neutral-500">
                        Loading your provider profile...
                    </p>
                )}

                {!loading && error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                        {error}
                    </div>
                )}
            </div>
        </main>
    );
}