import { useEffect, useState } from "react";
import { Plus, Images, Trash2, CloudUpload, X, } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog";
import { apiRequest, getImageUrl } from "@/services/api";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];
export default function ProviderPortfolio({ providerId, isOwner = false})
{
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [files, setFiles] = useState([]);
    const [dialog, setDialog] = useState(null);
    const [dialogError, setDialogError] = useState("");
    const endpoint = `/api/providers/${providerId}/portfolio`;

    useEffect(() => {
        let cancelled = false;

        async function loadPortfolio() {
            setLoading(true);
            setError("");

            try {
                const response = await apiRequest(endpoint);

                if(!cancelled) {
                    setPhotos(response.data || []);
                }
            } catch (err) {
                if(!cancelled) {
                    setError(err.message);
                }
            } finally {
                if(!cancelled) {
                    setLoading(false);
                }
            }
        }
        loadPortfolio();
        return () => {
            cancelled = true;
        };
    }, [endpoint]);
    function openDialog(nextDialog) {
        setFiles([]);
        setDialogError("");
        setDialog(nextDialog);
    }
    function closeDialog() {
        if(saving)
            return;
        setDialog(null);
        setDialogError("");
        setFiles([]);
    }
    function handleFileChange(event) {
        const selected = Array.from(event.target.files || []);
        event.target.value = "";

        const invalid = selected.find(
            (file) => !ALLOWED_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE);
            if(invalid) {
                setDialogError("Choose JPEG, PNG or WebP images under 5MB.");
                return;
            }
    if(files.length + selected.length > 10) {
        setDialogError("You can upload up to 10 images at a time.");
        return;
    }
    setDialogError("");
    setFiles((previous) => [...previous, ...selected]);
}
async function handleUpload() {
    if(!isOwner || saving || files.length === 0) {
        return;
    }
    setSaving(true);
    setDialogError("");

    const failed = [];
    try {
        for (const file of files) {
            try {
                const formData = new FormData();
                formData.append("file", file);

                const response = await apiRequest(endpoint, {
                    method: "POST",
                    body: formData,
                });
                setPhotos((previous) => [
                    response.data,
                    ...previous,
                ]);
            } catch (err) {
                failed.push(file);
                setDialogError(err.message || "Failed to upload image.");
            }
        }
        setFiles(failed);
        if(failed.length === 0) {
            setDialog(null);
        }
    } finally {
        setSaving(false);
    }
}

async function handleDelete() {
    if(!isOwner || saving || !dialog?.photo) {
        return;
    }
    setSaving(true);
    setDialogError("");

    try {
        await apiRequest(`${endpoint}/${dialog.photo.id}`,{
            method: "DELETE",
        });
        setPhotos((previous) =>
            previous.filter((photo) => photo.id !== dialog.photo.id)
        );
        setDialog(null);
    } catch (err) {
        setDialogError(err.message || "Failed to remove photograph.");
    } finally {
        setSaving(false);
    }
}

return (
        <section className="border-t border-[#d9cbc8] pt-6">
            {/* Portfolio heading */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="provider-display !text-2xl sm:!text-3xl">
                        Portfolio
                    </h2>
                    <p className="mt-2 text-sm text-neutral-600">
                        A selection of our previous work.
                    </p>
                </div>

                {isOwner && !loading && !error  && (
                    <Button
                        type="button"
                        className="provider-primary"
                        onClick={() =>
                            openDialog({ type: "upload" })
                        }>
                        <Plus className="size-4" />
                        Add photos
                    </Button>
                )}
            </div>

            {loading && (
                <p className="text-sm text-neutral-500">
                    Loading portfolio...
                </p>
            )}

            {error && (
                <p role="alert" className="text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Empty portfolio */}
            {!loading && !error && photos.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cdb9bf] bg-white/40 px-6 py-12 text-center">

                    <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#eadce1] text-[#65152D]">
                        <Images className="size-7 stroke-[1.5]" />
                    </div>

                    <h3 className="!font-serif !text-xl">
                        {isOwner
                            ? "Showcase your finest work"
                            : "No photographs yet"}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-neutral-500">
                        {isOwner
                            ? "Build your portfolio by adding photographs of your previous events and projects."
                            : "This provider hasn't added any portfolio photographs."}
                    </p>

                    {isOwner && (
                        <Button
                            type="button"
                            variant="outline"
                            className="provider-secondary mt-5"
                            onClick={() =>
                                openDialog({ type: "upload" })
                            }>
                            <Plus className="size-4" />
                            Add your first photo
                        </Button>
                    )}
                </div>
            )}
            {/* Gallery */}
            {!loading && photos.length > 0 && (
                <>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">

                        {photos.map((photo, index) => (
                            <article
                                key={photo.id}
                                className="group relative overflow-hidden rounded-xl border border-[#d9cbc8] bg-white">
                                <button
                                    type="button"
                                    aria-label={`View portfolio photo ${index + 1}`}
                                    className="block aspect-[4/3] w-full overflow-hidden"
                                    onClick={() =>
                                        openDialog({
                                            type: "view",
                                            photo,
                                        })
                                    }>
                                    <img
                                        src={getImageUrl(photo.imageUrl)}
                                        alt={`Portfolio photograph ${index + 1}`}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                                </button>

                                {isOwner && (
                                    <button
                                        type="button"
                                        aria-label={`Delete portfolio photo ${index + 1}`}
                                        className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full border border-white/40 bg-white/95 text-[#65152D] shadow-sm transition hover:bg-[#65152D] hover:text-white"
                                        onClick={() =>
                                            openDialog({
                                                type: "delete",
                                                photo,
                                            })
                                        }>
                                        <Trash2 className="size-4" />
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>

                    <p className="mt-4 text-center text-xs text-neutral-500">
                        {photos.length}{" "}
                        {photos.length === 1
                            ? "photograph"
                            : "photographs"}
                    </p>
                </>
            )}
            {/* Add photographs dialog */}
            {isOwner && dialog?.type === "upload" && (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open) closeDialog();
                    }}>
                    <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">

                        <DialogHeader>
                            <div className="flex items-center gap-3 pr-6">
                                <div className="provider-dialog-icon">
                                    <Images className="size-5" />
                                </div>

                                <div>
                                    <DialogTitle className="provider-dialog-title">
                                        Add photos
                                    </DialogTitle>

                                    <DialogDescription>
                                        Showcase your previous work.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="provider-form space-y-4">

                            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#c9afb7] bg-[#faf7f6] px-5 py-9 text-center transition hover:bg-[#f7eff2]">

                                <CloudUpload className="size-8 text-[#65152D]" />

                                <span className="font-medium text-[#65152D]">
                                    Choose portfolio photographs
                                </span>

                                <span className="text-xs text-neutral-500">
                                    JPEG, PNG or WebP · Max 5 MB each
                                </span>

                                <span className="text-xs text-neutral-500">
                                    Select up to 10 photographs
                                </span>

                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp"
                                    disabled={saving}
                                    onChange={handleFileChange}
                                    className="sr-only"/>
                            </label>

                            {files.length > 0 && (
                                <div className="space-y-2">
                                    {files.map((file, index) => (
                                        <div
                                            key={`${file.name}-${index}`}
                                            className="flex items-center gap-3 rounded-lg border border-[#e5d9dd] bg-[#faf7f6] p-3">
                                            <Images className="size-5 shrink-0 text-[#65152D]" />

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm">
                                                    {file.name}
                                                </p>

                                                <p className="text-xs text-neutral-500">
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={saving}
                                                aria-label="Remove selected file"
                                                onClick={() =>
                                                    setFiles((previous) =>
                                                        previous.filter(
                                                            (_, i) => i !== index
                                                        )
                                                    )
                                                }>
                                                <X className="size-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {dialogError && (
                                <p role="alert" className="text-sm text-red-700">
                                    {dialogError}
                                </p>
                            )}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className="provider-secondary"
                                disabled={saving}
                                onClick={closeDialog}>
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                className="provider-primary"
                                disabled={saving || files.length === 0}
                                onClick={handleUpload}>
                                {saving
                                    ? "Uploading..."
                                    : `Upload${files.length ? ` (${files.length})` : ""}`}
                            </Button>
                        </DialogFooter>

                    </DialogContent>
                </Dialog>
            )}

            {/* Full-size photograph */}
            {dialog?.type === "view" && (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open) closeDialog();
                    }}>
                    <DialogContent className="provider-dialog sm:max-w-4xl">
                        <DialogTitle className="sr-only">
                            Portfolio photograph
                        </DialogTitle>

                        <DialogDescription className="sr-only">
                            Full-size portfolio image.
                        </DialogDescription>

                        <img
                            src={getImageUrl(dialog.photo.imageUrl)}
                            alt="Portfolio photograph"
                            className="max-h-[75dvh] w-full rounded-lg object-contain"
                        />
                    </DialogContent>
                </Dialog>
            )}

            {/* Delete confirmation */}
            {isOwner && dialog?.type === "delete" && (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open) closeDialog();
                    }}>
                    <DialogContent className="provider-dialog sm:max-w-md">

                        <DialogHeader>
                            <DialogTitle className="provider-dialog-title">
                                Remove photograph?
                            </DialogTitle>

                            <DialogDescription>
                                This photograph will be permanently
                                removed from your portfolio.
                            </DialogDescription>
                        </DialogHeader>

                        <img
                            src={getImageUrl(dialog.photo.imageUrl)}
                            alt="Photograph to remove"
                            className="max-h-48 w-full rounded-lg object-cover"/>

                        {dialogError && (
                            <p role="alert" className="text-sm text-red-700">
                                {dialogError}
                            </p>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className="provider-secondary"
                                disabled={saving}
                                onClick={closeDialog}>
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                disabled={saving}
                                className="bg-red-700 text-white hover:bg-red-800"
                                onClick={handleDelete}>
                                {saving ? "Removing..." : "Remove photo"}
                            </Button>
                        </DialogFooter>

                    </DialogContent>
                </Dialog>
            )}

        </section>
    );
}