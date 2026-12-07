
import { apiRequest } from "../../../services/api.js";

export function getBookings(token) 
{
  return apiRequest("/api/bookings", {
    method: "GET",
    token
  });
}

export function updateBookingStatus(
  bookingId,
  status,
  message = ""
) 
{
  return apiRequest(`/api/bookings/${bookingId}/status`, {
    method: "PATCH",
    body: {
      status,
      message
    }
  });
}

// Create a booking request for an event
export async function createBookingRequest(
  eventId,
  providerServiceId,
  message
) {
  return apiRequest("/api/bookings", {
    method: "POST",
    body: {
      eventId,
      providerServiceId,
      message
    }
  });
}

export async function getAvailableServices() {
    const response = await apiRequest(
        "/api/bookings/available-services",
        {
            method: "GET"
        }
    );

    return response.services;
}