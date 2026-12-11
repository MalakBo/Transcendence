import { useState, useEffect } from "react";
import { patchProfile } from "../services/updateProfile.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";

export function EditProfile({ open, onClose, profileInfo = {}, onSaved }) {

    const [formData, setFormData] = useState({
        name: profileInfo.name || "",
        phone: profileInfo.phone || "",
        location: profileInfo.location || "",
        description: profileInfo.description || ""
    });

    const [originalInfo, setOriginalInfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const initialData = {
            name: profileInfo.name || "",
            phone: profileInfo.phone || "",
            location: profileInfo.location || "",
            description: profileInfo.description || ""
        };

        setFormData(initialData);
        setOriginalInfo(initialData);
        setError(null);
    }, [profileInfo, open]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const updatedFields = {};

        Object.keys(formData).forEach((key) => {
            const newValue = formData[key].trim();

            if (newValue !== originalInfo[key]) {
                updatedFields[key] = newValue;
            }
        });

        if (Object.keys(updatedFields).length === 0) {
            onClose();
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await patchProfile(updatedFields);

            onSaved(updatedFields);
            onClose();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-hidden p-0 sm:max-w-lg">

                {/* Header */}
                <DialogHeader className="border-b border-[#efe6dc] px-6 py-4">
                    <DialogTitle className="font-serif text-xl text-[#5D1C34]">
                        Edit Profile
                    </DialogTitle>

                    <DialogDescription>
                        Update your personal information.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col">

                    {/* Form fields */}
                    <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">

                        {/* Full name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                            />
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter your phone number"
                            />
                        </div>

                        {/* Location */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Input
                                id="location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Enter your location"
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">About Me</Label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Tell others a little about yourself and the events you organize."
                                rows={4}
                                className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[#5D1C34]"
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-red-600" role="alert">
                                {error}
                            </p>
                        )}

                    </div>

                    {/* Footer */}
                    <DialogFooter className="border-t border-[#efe6dc] px-6 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-[#5D1C34] hover:bg-[#4a1629]"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>

                </form>
            </DialogContent>
        </Dialog>
    );
}