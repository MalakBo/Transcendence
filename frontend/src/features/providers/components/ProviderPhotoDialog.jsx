import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ImageUpload from "@/components/ui/ImageUpload";
import { getImageUrl } from "@/services/api";
import { uploadProviderPhoto, removeProviderPhoto } from "../services/providerApi";
import "./provider-dialogs.css";

export default function ProviderPhotoDialog({ provider, kind, open, onClose, onPhotoUpdated }) {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    let label, currentImage, title;
    let aspectRatio = "aspect-video";

    if (kind === "logo") {
        label = "Business logo";
        title = "Edit business logo";
        currentImage = getImageUrl(provider.logoUrl);
        aspectRatio = "aspect-square";
    } else {
        label = "Cover photo";
        title = "Edit cover photo";
        currentImage = getImageUrl(provider.coverUrl);
    }

    function handleClose() {
        if (!loading) {
            onClose();
        }
    }

    function handleFileChange(value) {
        setFile(value);
        setError("");
    }
    async function savePhoto(remove = false) {
        if (loading) {
            return;
        }

        if (remove) {
            if (!currentImage) {
                return;
            }

            if (!window.confirm("Are you sure you want to remove this photo?")) {
                return;
            }
        } else if (!file) {
            return;
        }

        setLoading(true);
        setError("");

        try {
            let response;

            
                if (remove) {
                    response = await removeProviderPhoto(provider.id, kind);
                } else {
                    response = await uploadProviderPhoto(provider.id, kind, file);
                }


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
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    handleClose();
                }
            }}>
            <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <div className="flex items-center gap-3 pr-6">
                        <div className="provider-dialog-icon">
                            <Camera className="size-5" />
                        </div>

                        <div>
                            <DialogTitle className="provider-dialog-title">
                                {title}
                            </DialogTitle>

                            <DialogDescription>
                                Choose an image to present your business.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <ImageUpload
                    value={file}
                    onChange={handleFileChange}
                    currentImage={currentImage}
                    label={label}
                    disabled={loading}
                    aspectRatio={aspectRatio}/>

                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}

                <DialogFooter className="flex-wrap gap-2">
                    {currentImage && (
                        <Button
                            type="button"
                            variant="ghost"
                            className="text-red-700 hover:text-red-800 sm:mr-auto"
                            disabled={loading}
                            onClick={() => savePhoto(true)}>
                            <Trash2 className="size-4" />
                            Remove
                        </Button>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        className="provider-secondary"
                        onClick={handleClose}
                        disabled={loading}>
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        className="provider-primary"
                        disabled={!file || loading}
                        onClick={() => savePhoto()}>
                        {loading ? "Saving..." : "Save photo"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}