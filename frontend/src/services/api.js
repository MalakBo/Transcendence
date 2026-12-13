export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:4430";
export async function apiRequest(
  endpoint,
  { method = "GET", body, token, ...options } = {}
) {
  const headers = new Headers(options.headers);
  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }
  if(isFormData) {
    headers.delete("Content-Type");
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

  // token expired or missing: tell the app the session ended
  if (response.status === 401) {
    window.dispatchEvent(new Event("session-expired"));
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${response.status})`
    );
  }

  return data;
}

export function getImageUrl(imagePath)
{
  if (!imagePath) return null;

  const apiUrl = new URL(API_BASE_URL, window.location.origin);

  return new URL(imagePath, apiUrl).href;
}