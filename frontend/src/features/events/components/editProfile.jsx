import { useState, useEffect } from "react";
import { patchProfile } from "../services/updateProfile.js";
import { uploadAvatar } from "../services/avatarService.js";
import { getImageUrl } from "../../../services/api.js";

import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from "@/components/ui/dialog";

export function EditProfile({ open, onClose, profileInfo, onSaved }) {
    const [formData, setFormData] = useState({
        name: profileInfo.name || "",
        phone: profileInfo.phone || ""
    });

    const [avatarFile, setAvatarFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [originalInfo, setOriginalInfo] = useState({});

    useEffect(() => {
        const initialData = {
            name: profileInfo.name || "",
            phone: profileInfo.phone || ""
        };

        setFormData(initialData);
        setOriginalInfo(initialData);
        setAvatarFile(null);
        setError(null);
    }, [profileInfo, open]);

    useEffect(() => {
        if (!avatarFile) {
            setPreviewUrl(null);
            return;
        }

        const imageUrl = URL.createObjectURL(avatarFile);
        setPreviewUrl(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [avatarFile]);

    async function handleSubmit(event) {
        event.preventDefault();

        const updatedFields = {};
        Object.keys(formData).forEach((key) => {
            if (formData[key] !== originalInfo[key]) {
                updatedFields[key] = formData[key];
            }
        });
        Object.keys(updatedFields).forEach((key) => {
            if (updatedFields[key].trim() === "") {
                delete updatedFields[key];
            }
        });
        if (Object.keys(updatedFields).length === 0 && !avatarFile) {
            onClose();
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let savedInfo = { ...updatedFields };
            if (Object.keys(updatedFields).length > 0) {
                await patchProfile(updatedFields);
            }

            if (avatarFile) {
                const result = await uploadAvatar(avatarFile);
                savedInfo.avatarUrl = result.avatarUrl;
            }

            onSaved(savedInfo);
            onClose();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>
                        Update your personal information.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block font-medium">
                            Profile Picture
                        </label>
                        {(previewUrl || profileInfo.avatarUrl) && (
                            <img
                                src={getImageUrl(profileInfo.avatarUrl)}
                                alt={profileInfo.name}
                                className="-mt-16 size-32 shrink-0 rounded-2xl border-4 border-white object-cover shadow"
                            />
                        )}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                setAvatarFile(event.target.files[0] || null)
                            }
                            className="w-full rounded-lg border p-3"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            JPEG, PNG or WebP. Maximum size: 5 MB.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            Full Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    name: event.target.value
                                })
                            }
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    phone: event.target.value
                                })
                            }
                            className="w-full rounded-lg border p-3"
                        />
                    </div>
                    <div>
                        <label className="mb-2 block font-medium">
                            Location
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    location: event.target.value
                                })
                            }
                            className="w-full rounded-lg border p-3"
                        />
                    </div>
                    <div>
                        <label className="mb-2 block font-medium">
                            Description
                        </label>
                        <input
                            type="text"
                            value={formData.description}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    description: event.target.value
                                })
                            }
                            className="w-full rounded-lg border p-3"
                        />
                    </div>
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border px-5 py-2"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-[#5D1C34] px-5 py-2 text-white hover:bg-[#4a1629] disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}