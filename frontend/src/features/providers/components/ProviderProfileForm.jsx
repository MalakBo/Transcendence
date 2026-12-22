import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { updateProvider } from "../services/providerApi";
import "./provider-dialogs.css";

export default function ProviderProfileForm({ profileToEdit, onProfileUpdated, onCancel, onSavingChange }) {
    const prefix = useId();

    const [businessName, setBusinessName] = useState(profileToEdit.businessName ?? "");
    const [location, setLocation] = useState(profileToEdit.location ?? "");
    const [description, setDescription] = useState(profileToEdit.description ?? "");
    const [websiteUrl, setWebsiteUrl] = useState(profileToEdit.websiteUrl ?? "");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) {
            return;
        }

        if (!businessName.trim() || !location.trim()) {
            setError("Business name and location are required.");
            return;
        }

        setLoading(true);
        setError("");
        onSavingChange?.(true);

        try {
            const profileData = {
                businessName: businessName.trim(),
                location: location.trim(),
                description: description.trim() || null,
                websiteUrl: websiteUrl.trim() || null,
            };

            const response = await updateProvider(
                profileToEdit.id,
                profileData
            );

            if (!response.data?.id) {
                throw new Error("Invalid provider profile response.");
            }

            onProfileUpdated(response.data);

        } catch (err) {
            setError(err.message || "Failed to save provider profile.");
        } finally {
            setLoading(false);
            onSavingChange?.(false);
        }
    }

    return (
        <form className="provider-form space-y-4" onSubmit={handleSubmit}>
            <div>
                <label htmlFor={`${prefix}-name`}>
                    Business name *
                </label>

                <input
                    id={`${prefix}-name`}
                    type="text"
                    required
                    disabled={loading}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Enter your business name"
                />
            </div>

            <div>
                <label htmlFor={`${prefix}-location`}>
                    Location *
                </label>

                <input
                    id={`${prefix}-location`}
                    type="text"
                    required
                    disabled={loading}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Rabat, Morocco"
                />
            </div>

            <div>
                <label htmlFor={`${prefix}-description`}>
                    About your business
                </label>

                <textarea
                    id={`${prefix}-description`}
                    rows={4}
                    disabled={loading}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell clients about your business..."
                />
            </div>

            <div>
                <label htmlFor={`${prefix}-website`}>
                    Website (optional)
                </label>

                <input
                    id={`${prefix}-website`}
                    type="url"
                    disabled={loading}
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                />
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-700">
                    {error}
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button
                    type="button"
                    variant="outline"
                    className="provider-secondary"
                    disabled={loading}
                    onClick={onCancel}>
                    Cancel
                </Button>

                <Button
                    type="submit"
                    className="provider-primary"
                    disabled={loading}>
                    {loading ? "Saving..." : "Save changes"}
                </Button>
            </div>
        </form>
    );
}