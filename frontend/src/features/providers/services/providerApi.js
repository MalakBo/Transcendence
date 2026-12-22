import { apiRequest } from "@/services/api";
import { uploadPhoto } from "./uploadPhoto";


export function getMyProvider() {
    return apiRequest("/api/providers/me");
}

export function initializeMyProvider() {
    return apiRequest("/api/providers/me", {
        method: "POST",
    });
}

export function getProviderById(id) {
    return apiRequest(`/api/providers/${id}`);
}

export function updateProvider(id, data) {
    return apiRequest(`/api/providers/${id}`, {
        method: "PATCH",
        body: data,
    });
}


export function getCategories() {
    return apiRequest("/api/providers/categories");
}

export function getProviderServices(providerId) {
    return apiRequest(`/api/providers/${providerId}/services`);
}

export function createService(providerId, data) {
    return apiRequest(`/api/providers/${providerId}/services`, {
        method: "POST",
        body: data,
    });
}

export function updateService(providerId, serviceId, data) {
    return apiRequest(
        `/api/providers/${providerId}/services/${serviceId}`,
        {
            method: "PATCH",
            body: data,
        }
    );
}

export function deleteProviderService(providerId, serviceId) {
    return apiRequest(
        `/api/providers/${providerId}/services/${serviceId}`,
        {
            method: "DELETE",
        }
    );
}


export function uploadProviderPhoto(providerId, kind, file) {
    return uploadPhoto(
        `/api/providers/${providerId}/photos/${kind}`,
        file
    );
}

export function removeProviderPhoto(providerId, kind) {
    return apiRequest(`/api/providers/${providerId}/photos/${kind}`, {
        method: "DELETE",
    });
}


export function uploadServicePhoto(providerId, serviceId, file) {
    return uploadPhoto(
        `/api/providers/${providerId}/services/${serviceId}/photo`,
        file
    );
}



export function discoverServices({
    page,
    search,
    location,
    category,
    minPrice,
    maxPrice,
    sort
}) {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", "6");

    if (search.trim()) {
        params.set("search", search.trim());
    }

    if (location.trim()) {
        params.set("location", location.trim());
    }

    if (category.trim()) {
        params.set("category", category.trim());
    }

    if (sort !== "default") {
        params.set("sort", sort);
    }

    if (minPrice !== "") {
        params.set("minPrice", minPrice);
    }

    if (maxPrice !== "") {
        params.set("maxPrice", maxPrice);
    }

    return apiRequest(
        `/api/providers/services?${params.toString()}`
    );
}

export function getEvents() {
    return apiRequest("/api/events");
}

export function getProviderBookings() {
    return apiRequest("/api/bookings");
}