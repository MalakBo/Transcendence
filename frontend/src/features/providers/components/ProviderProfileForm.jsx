import { useEffect, useId, useState } from "react";
import { apiRequest } from "@/services/api";
import { Button } from "@/components/ui/button";
import "./provider-dialogs.css";

export default function ProviderProfileForm({ profileToEdit, onProfileCreated, onProfileUpdated, onCancel, onSavingChange, showHeading = true }) {
    const prefix = useId();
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
        if (loading) return;
        if (!businessName.trim() || !location.trim()) { setError("Business name and location are required."); return; }
        setLoading(true);
        onSavingChange?.(true);
        setError("");
        try {
            const response = await apiRequest(isEditing ? `/api/providers/${profileToEdit.id}` : "/api/providers", {
                method: isEditing ? "PATCH" : "POST",
                body: { businessName: businessName.trim(), location: location.trim(), description: description.trim() || null, websiteUrl: websiteUrl.trim() || null },
            });
            if (isEditing) onProfileUpdated?.(response.data);
            else onProfileCreated?.(response.data);
        } catch (err) {
            setError(err.message || "Failed to save provider profile.");
        } finally {
            setLoading(false);
            onSavingChange?.(false);
        }
    }
    return (
        <form className="provider-form space-y-4" onSubmit={handleSubmit}>
            {showHeading && <h2 className="provider-display !text-2xl">{isEditing ? "Edit business profile" : "Create business profile"}</h2>}
            <div><label htmlFor={`${prefix}-name`}>Business name *</label><input id={`${prefix}-name`} required disabled={loading} value={businessName} onChange={e => setBusinessName(e.target.value)} /></div>
            <div><label htmlFor={`${prefix}-location`}>Location *</label><input id={`${prefix}-location`} required disabled={loading} value={location} onChange={e => setLocation(e.target.value)} /></div>
            <div><label htmlFor={`${prefix}-description`}>About your business</label><textarea id={`${prefix}-description`} rows={4} disabled={loading} value={description} onChange={e => setDescription(e.target.value)} placeholder="Tell clients about your business..." /></div>
            <div><label htmlFor={`${prefix}-website`}>Website (optional)</label><input id={`${prefix}-website`} type="url" disabled={loading} value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://example.com" /></div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2 pt-2">
                {onCancel && <Button type="button" variant="outline" className="provider-secondary" disabled={loading} onClick={onCancel}>Cancel</Button>}
                <Button type="submit" className="provider-primary" disabled={loading}>{loading ? "Saving..." : isEditing ? "Save changes" : "Create profile"}</Button>
            </div>
        </form>
    );
}
