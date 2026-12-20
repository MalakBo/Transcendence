import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ImageUpload from "@/components/ui/ImageUpload";
import { getImageUrl } from "@/services/api";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

export default function UserForm({
    user,
    onSubmit,
    onCancel,
    loading,
    error
}) {
    const isEditing = Boolean(user);
    const [imageFile, setImageFile] = useState(null);

    const [form, setForm] = useState({
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        password: "",
        role: user?.role ?? "ORGANIZER",
        isActive: user?.isActive ?? true
    });

    function updateField(field, value) {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        const data = {
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            role: form.role
        };

        if (isEditing) {
            data.isActive = form.isActive;
        } else {
            data.password = form.password;
        }

        onSubmit(data, imageFile);
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            <div className="mx-auto w-full max-w-48">
                <ImageUpload
                    value={imageFile}
                    onChange={setImageFile}
                    currentImage={getImageUrl(user?.avatarUrl)}
                    label="Profile picture (optional)"
                    disabled={loading}
                    aspectRatio="aspect-square"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="user-name">
                    Full name
                </Label>

                <Input
                    id="user-name"
                    value={form.name}
                    onChange={e =>
                        updateField("name", e.target.value)
                    }
                    placeholder="Enter full name"
                    required
                    disabled={loading}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="user-email">
                    Email
                </Label>

                <Input
                    id="user-email"
                    type="email"
                    value={form.email}
                    onChange={e =>
                        updateField("email", e.target.value)
                    }
                    placeholder="user@example.com"
                    required
                    disabled={loading}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="user-phone">
                    Phone number (optional)
                </Label>

                <Input
                    id="user-phone"
                    type="tel"
                    value={form.phone}
                    onChange={e =>
                        updateField("phone", e.target.value)
                    }
                    placeholder="Enter phone number"
                    disabled={loading}
                />
            </div>

            {!isEditing && (
                <div className="space-y-2">
                    <Label htmlFor="user-password">
                        Password
                    </Label>

                    <Input
                        id="user-password"
                        type="password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={e =>
                            updateField("password", e.target.value)
                        }
                        minLength={8}
                        placeholder="At least 8 characters"
                        required
                        disabled={loading}
                    />
                </div>
            )}

            <div className="space-y-2">
                <Label htmlFor="user-role">
                    Role
                </Label>

                <Select
                    value={form.role}
                    onValueChange={value =>
                        updateField("role", value)
                    }
                    disabled={loading}
                >
                    <SelectTrigger
                        id="user-role"
                        className="w-full"
                    >
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="ORGANIZER">
                            Organizer
                        </SelectItem>

                        <SelectItem value="PROVIDER">
                            Provider
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isEditing && (
                <div className="space-y-2">
                    <Label htmlFor="user-status">
                        Account status
                    </Label>

                    <Select
                        value={form.isActive ? "ACTIVE" : "INACTIVE"}
                        onValueChange={value =>
                            updateField("isActive", value === "ACTIVE")
                        }
                        disabled={loading}
                    >
                        <SelectTrigger
                            id="user-status"
                            className="w-full"
                        >
                            <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="ACTIVE">
                                Active
                            </SelectItem>

                            <SelectItem value="INACTIVE">
                                Inactive
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}

            {error && (
                <p
                    role="alert"
                    className="text-sm text-destructive"
                >
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-2 pt-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? "Saving..."
                        : isEditing
                            ? "Save changes"
                            : "Create user"}
                </Button>
            </div>
        </form>
    );
}
