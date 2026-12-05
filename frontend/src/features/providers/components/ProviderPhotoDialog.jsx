import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ImageUpload from "@/components/ui/ImageUpload";
import { apiRequest, getImageUrl } from "@/services/api";
import "./provider-dialogs.css";

export default function ProviderPhotoDialog({ provider, service, kind, open, onClose, onPhotoUpdated }) {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const isService = kind === "service";
    const isLogo = kind === "logo";
    const label = isService ? "Service image" : isLogo ? "Business logo" : "Cover photo";
    const currentImage = getImageUrl(isService ? service?.imageUrl : provider?.[isLogo ? "logoUrl" : "coverUrl"]);
    const endpoint = isService
        ? `/api/providers/${provider.id}/services/${service.id}/photo`
        : `/api/providers/${provider.id}/photos/${kind}`;

    function handleClose() {
        if (!loading) onClose();
    }

    async function savePhoto(remove = false) {
        if (loading || (remove ? !currentImage : !file)) return;
        if (remove && !window.confirm(`Remove this ${label.toLowerCase()}?`)) return;
        setLoading(true);
        setError("");
        try {
            const options = { method: remove ? "DELETE" : "PATCH" };
            if (!remove) {
                const body = new FormData();
                body.append("file", file);
                options.body = body;
            }

            const response = await apiRequest(endpoint, options);
            if (!response.data?.id) {
                throw new Error("Invalid photo update response.");
            }
            onPhotoUpdated(response.data);
            onClose();
        } catch (err) {
            setError(err.message || "Failed to update photo.");
        } finally {
            setLoading(false);
        }
    }
    return (
        <Dialog open={open} onOpenChange={next => { if (!next) handleClose(); }}>
            <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <div className="flex items-center gap-3 pr-6">
                        <div className="provider-dialog-icon"><Camera className="size-5" /></div>
                        <div><DialogTitle className="provider-dialog-title">{isService ? "Change service photo" : `Edit ${label.toLowerCase()}`}</DialogTitle><DialogDescription>Choose an image to present your business.</DialogDescription></div>
                    </div>
                </DialogHeader>
                <ImageUpload value={file} onChange={value => { setFile(value); setError(""); }} currentImage={currentImage} label={label} disabled={loading} aspectRatio={isLogo ? "aspect-square" : "aspect-video"} />
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <DialogFooter className="flex-wrap gap-2">
                    {currentImage && <Button type="button" variant="ghost" className="text-red-700 hover:text-red-800 sm:mr-auto" disabled={loading} onClick={() => savePhoto(true)}><Trash2 className="size-4" /> Remove</Button>}
                    <Button type="button" variant="outline" className="provider-secondary" onClick={handleClose} disabled={loading}>Cancel</Button>
                    <Button type="button" className="provider-primary" disabled={!file || loading} onClick={() => savePhoto()}>{loading ? "Saving..." : "Save photo"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
