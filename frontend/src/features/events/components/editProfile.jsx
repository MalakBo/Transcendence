import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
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
        location: profileInfo.location || "",
        description: profileInfo.description || ""
    });

    const [originalInfo, setOriginalInfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const initialData = {
            name: profileInfo.name || "",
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
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                {/* Header */}
                <DialogHeader>
                    <div className="flex items-center gap-3 pr-6">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Pencil className="size-5" />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-lg font-semibold text-foreground">
                                Edit profile
                            </DialogTitle>
                            <DialogDescription>
                                Update your personal information.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {/* Form fields */}
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Input
                                id="location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Enter your location"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">About Me</Label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Tell others a little about yourself and the events you organize."
                                rows={4}
                                className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"/>
                        </div>
                        {error && (
                            <p className="text-sm text-danger" role="alert">
                                {error}
                            </p>
                        )}
                    </div>
                    {/* Footer */}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}>
                            {loading ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}