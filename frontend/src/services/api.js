export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:4430"; // i changd this after https

export async function apiRequest(
  endpoint,
  { method = "GET", body, token, ...options } = {}
) {
  const headers = new Headers(options.headers);
  const isFormData = body instanceof FormData; //image upload will be sent as FormData, so we don't want to set Content-Type for that

  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }
  if(isFormData) {
    headers.delete("Content-Type"); // Let the browser set the correct Content-Type for FormData
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

const url = `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: "include",
    ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${response.status})`
    );
  }

  return data;
}

// converts backend image paths into URLs that the browser can display.
export function getImageUrl(imagePath) {
  if (!imagePath) return null;

  const apiUrl = new URL(
    API_BASE_URL,
    window.location.origin
  );

  return new URL(imagePath, apiUrl).href;
}