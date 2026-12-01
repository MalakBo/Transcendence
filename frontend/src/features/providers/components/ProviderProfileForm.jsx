import { useEffect, useState} from "react";
import { apiRequest } from "../../../services/api";

export default function ProviderProfileForm({ profileToEdit, onProfileCreated, onProfileUpdated, onCancel,})
{
    const [businessName, setBusinessName] = useState("");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [websiteUrl, setWebsiteUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(profileToEdit);

    useEffect(() => {
        setBusinessName(profileToEdit?.businessName ?? "");
        setLocation(profileToEdit?.location ?? "");
        setDescription(profileToEdit?.description ?? "");
        setWebsiteUrl(profileToEdit?.websiteUrl ?? "");
        setError("");
    }, [profileToEdit]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        
        try {
            const endpoint = isEditing ? `/api/providers/${profileToEdit.id}` : "/api/providers";
            const response = await apiRequest(endpoint, {
                method: isEditing ? "PATCH" : "POST",
                body: {
                    businessName: businessName.trim(),
                    location: location.trim(),
                    description: description.trim() || null,
                    websiteUrl: websiteUrl.trim() || null,
                },
            });
            if(isEditing) {
                onProfileUpdated?.(response.data);
            } else {
                onProfileCreated?.(response.data);
            }
        } catch (err) {
            setError(err.message || "Failed to save provider profile.");
        } finally {
            setLoading(false);
        }
    }
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-semibold text-neutral-950">
                {isEditing ? "Edit business profile" : "Create business profile"}
            </h2>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Business name
                </label>
                <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required 
                className="w-full rounded-lg border border-neutral-300 px-4 py-3"/>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Location
                </label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} required
                className="w-full rounded-lg border border-neutral-300 px-4 py-3"/>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Description
                </label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} 
                className="w-full rounded-lg border border-neutral-300 px-4 py-3"/>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Website URL
                </label>
                <input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://example.com" className="w-full rounded-lg border border-neutral-300 px-4 py-3" />
            </div>
            <div className="flex items-center gap-3">
                <button type="submit" disabled={loading} className="rounded-lg bg-neutral-950 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50">
                    {loading ? "Saving..." : isEditing ? "Save changes" : "Create profile"}
                </button>
                { isEditing && (
                    <button type="button" onClick={onCancel} disabled={loading} className="rounded-lg border border-neutral-300 px-5 py-3 text-sm font-medium hover:bg-neutral-100">
                        Cancel
                    </button>  
                )}
            </div>
        </form>
    );
}