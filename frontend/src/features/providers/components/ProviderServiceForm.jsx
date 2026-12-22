import { useId, useState } from "react";
import { getImageUrl } from "@/services/api";
import ImageUpload from "@/components/ui/ImageUpload";
import { Button } from "@/components/ui/button";
import { createService, updateService, uploadServicePhoto } from "../services/providerApi";
import "./provider-dialogs.css";

export default function ProviderServiceForm({ providerId, categories = [], serviceToEdit, onServiceCreated, onServiceUpdated, onCancel, onSavingChange }) {
    const prefix = useId();
    const isEditing = Boolean(serviceToEdit);

    const [name, setName] = useState(serviceToEdit?.name ?? "");
    const [categoryId, setCategoryId] = useState(serviceToEdit?.categoryId ?? "");
    const [description, setDescription] = useState(serviceToEdit?.description ?? "");
    const [price, setPrice] = useState(String(serviceToEdit?.price ?? ""));
    const [pricingType, setPricingType] = useState(serviceToEdit?.pricingType ?? "FIXED");
    const [image, setImage] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    let submitLabel = "Add service";

    if (loading) {
        submitLabel = "Saving...";
    } else if (isEditing) {
        submitLabel = "Save changes";
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) {
            return;
        }

        const servicePrice = Number(price);

        if ( !name.trim() || !categoryId || price.trim() === "" ||
            !Number.isFinite(servicePrice) ||
            servicePrice < 0
        ) {
            setError("Enter a title, category and valid price.");
            return;
        }

        setError("");
        setLoading(true);
        onSavingChange?.(true);

        try {
            const serviceData = {
                categoryId,
                name: name.trim(),
                description: description.trim(),
                price: servicePrice,
                pricingType,
            };

            let response;

            if (isEditing) {
                response = await updateService(
                    providerId,
                    serviceToEdit.id,
                    serviceData
                );
            } else {
                response = await createService(providerId, serviceData);
            }

            if (!response.data?.id) {
                throw new Error("Invalid service response.");
            }

            let savedService = {
                ...serviceToEdit,
                ...response.data,
            };

            let warning = "";

            if (!isEditing && image) {
                try {
                    const photoResponse = await uploadServicePhoto(
                        providerId,
                        savedService.id,
                        image
                    );

                    if ( photoResponse.data?.id !== savedService.id || !photoResponse.data?.imageUrl ) {
                        throw new Error("Invalid photo upload response.");
                    }

                    savedService = {
                        ...savedService,
                        ...photoResponse.data,
                    };
                } catch (err) {
                    warning =
                        "Service saved, but the photo could not be updated. " +
                        "" +
                        (err.message || "");
                }
            }

            if (isEditing) {
                onServiceUpdated(savedService, warning);
            } else {
                onServiceCreated(savedService, warning);
            }
        } catch (err) {
            setError(err.message || "Failed to save service.");
        } finally {
            setLoading(false);
            onSavingChange?.(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="provider-form grid grid-cols-1 gap-4 sm:grid-cols-2">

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
                        <option key={category.id} value={category.id}>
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
                    type="text"
                    required
                    disabled={loading}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Wedding photography"
                />
            </div>

            <div className="sm:col-span-2">
                <label htmlFor={`${prefix}-description`}>
                    Description
                </label>

                <textarea
                    id={`${prefix}-description`}
                    rows={3}
                    maxLength={500}
                    disabled={loading}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your service and what's included..."
                />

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
                        placeholder="2500"
                    />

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
                {!isEditing && (
                    <ImageUpload
                    label="Service image (optional)"
                    value={image}
                    onChange={setImage}
                    currentImage={getImageUrl(serviceToEdit?.imageUrl)}
                    disabled={loading}
                    aspectRatio="aspect-[3/1]"
                />
                )}
            </div>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-700 sm:col-span-2"
                >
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
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}