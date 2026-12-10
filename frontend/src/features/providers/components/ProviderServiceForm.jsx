import { useEffect, useId, useState } from "react";
import { apiRequest, getImageUrl } from "@/services/api";
import ImageUpload from "@/components/ui/ImageUpload";
import { Button } from "@/components/ui/button";
import "./provider-dialogs.css";

export default function ProviderServiceForm({ providerId, onServiceCreated, serviceToEdit, onServiceUpdated, onCancel, onSavingChange, showHeading = false }) {
    const prefix = useId();
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [pricingType, setPricingType] = useState("FIXED");
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const isEditing = Boolean(serviceToEdit);
    useEffect(() => {
        setName(serviceToEdit?.name ?? "");
        setCategoryId(serviceToEdit?.categoryId ?? "");
        setDescription(serviceToEdit?.description ?? "");
        setPrice(serviceToEdit?.price != null ? String(serviceToEdit.price) : "");
        setPricingType(serviceToEdit?.pricingType ?? "FIXED");
        setImage(null);
        setError("");
    }, [serviceToEdit]);
    useEffect(() => {
        let cancelled = false;
        apiRequest("/api/providers/categories").then(response => { if (!cancelled) setCategories(Array.isArray(response.data) ? response.data : []); }).catch(err => { if (!cancelled) setError(err.message || "Failed to load categories."); });
        return () => { cancelled = true; };
    }, []);
    async function handleSubmit(e) {
    e.preventDefault();

    if (loading) {
        return;
    }

    if (
        !name.trim() ||
        !categoryId ||
        price.trim() === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
    ) {
        setError("Enter a title, category and valid price.");
        return;
    }

    setError("");
    setLoading(true);
    onSavingChange?.(true);

    try {
        const endpoint = isEditing
            ? `/api/providers/${providerId}/services/${serviceToEdit.id}`
            : `/api/providers/${providerId}/services`;

        const response = await apiRequest(endpoint, {
            method: isEditing ? "PATCH" : "POST",
            body: {
                categoryId,
                name: name.trim(),
                description: description.trim(),
                price: Number(price),
                pricingType,
            },
        });

        if (!response.data?.id) {
            throw new Error("Invalid service update response.");
        }

        let savedService = {
            ...serviceToEdit,
            ...response.data,
        };

        let warning = "";
        if (image) {
            try {
                const body = new FormData();
                body.append("file", image);

                const photoResponse = await apiRequest(
                    `/api/providers/${providerId}/services/${savedService.id}/photo`,
                    {
                        method: "PATCH",
                        body,
                    }
                );

                if (
                    photoResponse.data?.id !== savedService.id ||
                    !photoResponse.data?.imageUrl
                ) {
                    throw new Error("Invalid photo upload response.");
                }

                savedService = {
                    ...savedService,
                    ...photoResponse.data,
                };

            } catch (err) {
                warning =
                    "Service saved, but the photo could not be updated. " +
                    "Use Change photo to retry. " +
                    (err.message || "");
            }
        }

        if (isEditing) {
            onServiceUpdated?.(savedService, warning);
        } else {
            onServiceCreated?.(savedService, warning);
        }

    } catch (err) {
        setError(err.message || "Failed to save service.");

    } finally {
        setLoading(false);
        onSavingChange?.(false);
    }
}
    return (
        <form
            onSubmit={handleSubmit}
            className="provider-form grid grid-cols-1 gap-4 sm:grid-cols-2" >
            {showHeading && (
                <h3 className="provider-display sm:col-span-2">
                    {isEditing ? "Edit service" : "Add service"}
                </h3>
            )}

            <div className="min-w-0">
                <label htmlFor={`${prefix}-category`}>
                    Service category *
                </label>

                <select
                    id={`${prefix}-category`}
                    required
                    disabled={loading}
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}>
                    <option value="">Select a category</option>

                    {categories.map((category) => (
                        <option
                            key={category.id}
                            value={category.id}
                        >
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="min-w-0">
                <label htmlFor={`${prefix}-title`}>
                    Service title *
                </label>

                <input
                    id={`${prefix}-title`}
                    required
                    disabled={loading}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Wedding photography"/>
            </div>

            <div className="sm:col-span-2">
                <label htmlFor={`${prefix}-description`}>
                    Description
                </label>

                <textarea
                    id={`${prefix}-description`}
                    rows={3}
                    value={description}
                    maxLength={500}
                    disabled={loading}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your service and what's included..."/>

                <p className="mt-1 text-right text-xs text-neutral-500">
                    {description.length} / 500
                </p>
            </div>

            <div className="min-w-0">
                <label htmlFor={`${prefix}-price`}>
                    Price *
                </label>

                <div className="service-price-field">
                    <input
                        id={`${prefix}-price`}
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        disabled={loading}
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="2500"/>

                    <span>MAD</span>
                </div>
            </div>

            <div className="min-w-0">
                <label htmlFor={`${prefix}-pricing`}>
                    Pricing type *
                </label>

                <select
                    id={`${prefix}-pricing`}
                    disabled={loading}
                    value={pricingType}
                    onChange={(e) => setPricingType(e.target.value)}>
                    <option value="FIXED">Fixed price</option>
                    <option value="PER_HOUR">Per hour</option>
                    <option value="PER_GUEST">Per guest</option>
                    <option value="CUSTOM">Custom</option>
                </select>
            </div>

            <div className="sm:col-span-2">
                <ImageUpload
                    label="Service image (optional)"
                    value={image}
                    onChange={setImage}
                    currentImage={getImageUrl(serviceToEdit?.imageUrl)}
                    disabled={loading}
                    aspectRatio="aspect-[3/1]"/>
            </div>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-700 sm:col-span-2">
                    {error}
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 sm:col-span-2">
                <Button
                    type="button"
                    variant="outline"
                    className="provider-secondary"
                    onClick={onCancel}
                    disabled={loading}>
                    Cancel
                </Button>

                <Button
                    type="submit"
                    className="provider-primary"
                    disabled={loading || !categories.length}>
                    {loading
                        ? "Saving..."
                        : isEditing
                            ? "Save changes"
                            : "Add service"}
                </Button>
            </div>
        </form>
    );
}