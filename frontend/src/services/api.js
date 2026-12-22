
export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:4430";

<<<<<<< ours
export async function apiRequest(
  endpoint,
  { method = "GET", body, token, ...options } = {}
) {
=======
export async function apiRequest(endpoint, { method = "GET", body, ...options } = {}) {
>>>>>>> theirs
  const headers = new Headers(options.headers);

  const isFormData = body instanceof FormData;
  const isRawFile = body instanceof Blob;

  if (body !== undefined && !isFormData && !isRawFile) {
    headers.set("Content-Type", "application/json");
  }

  if (isFormData) {
    headers.delete("Content-Type");
  }
<<<<<<< ours

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
=======
>>>>>>> theirs

  const url = `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

  const requestBody = body === undefined
    ? undefined
    : isFormData || isRawFile
      ? body
      : JSON.stringify(body);

<<<<<<< ours
  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: "include",
    ...(body !== undefined ? { body: requestBody } : {}),
  });

  const data = await response.json().catch(() => null);

  // Token expired or missing: tell the app the session ended.
=======
const requestOptions = {
  ...options,
  method,
  headers,
  credentials: "include"
};

if (body !== undefined) {
  if (isFormData) {
    requestOptions.body = body;
  } else {
    requestOptions.body = JSON.stringify(body);
  }
}

const response = await fetch(url, requestOptions);

  const data = await response.json().catch(() => null);

>>>>>>> theirs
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

export function getImageUrl(imagePath) {
  if (!imagePath) return null;

  const apiUrl = new URL(API_BASE_URL, window.location.origin);

  return new URL(imagePath, apiUrl).href;
}
