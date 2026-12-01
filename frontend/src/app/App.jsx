
import { Routes, Route, Navigate } from "react-router-dom";

import { LoginForm } from "../features/auth/components/form/LoginForm";
import { SignUp } from "../features/auth/components/form/SignUp";
import { MyEvents } from "../features/events/components/MyEvents.jsx";

import BookingsPage from "../features/bookings/pages/BookingsPage";
import BookingRequestPage from "../features/bookings/pages/BookingRequestPage";

import ProviderListPage from "../features/providers/pages/ProviderListPage";
import EventListPage from "../features/providers/pages/EventListPage";
import ProviderDetailPage from "../features/providers/pages/ProviderDetailPage";
import MyProviderProfilePage from "../features/providers/pages/MyProviderProfilePage";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import { ListFriends } from "../features/friends/pages/friendsList";
import { FriendRequests } from "../features/friends/pages/friendsRequest";

import { AppLayout } from "../components/layout/AppLayout";

function Placeholder({ title }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>EventMatch — {title} module</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginForm />} />
      <Route path="/signup" element={<SignUp />} />

      {/* Authenticated users */}
      <Route element={<ProtectedRoute />}>
        <Route path="/chat" element={<Placeholder title="Chat" />} />
        <Route path="/providers/:id" element={<ProviderDetailPage />} />

        {/* Bookings */}
        <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER"]} />}>
          <Route path="/bookings" element={<BookingsPage />} />
        </Route>

        {/* Provider booking requests */}
        <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
          <Route path="/bookings/request/:eventId" element={<BookingRequestPage />} />
        </Route>
      </Route>

      {/* Provider and admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ADMIN"]} />}>
        <Route path="/" element={<Navigate to="/events" replace />} />
        <Route path="/events" element={<EventListPage />} />
      </Route>

      {/* Provider-only routes */}
      <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
        <Route path="/providers/me" element={<MyProviderProfilePage />} />
      </Route>

      {/* Organizer and admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["ORGANIZER", "ADMIN"]} />}>
        <Route path="/my-events" element={<MyEvents />} />
        <Route path="/services" element={<ProviderListPage />} />
      </Route>

      {/* Provider directory */}
      <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER", "ADMIN"]} />}>
        <Route path="/providers" element={<ProviderListPage />} />
      </Route>

      {/* Page not found */}
      <Route path="*" element={<Placeholder title="Page not found" />} />
    </Routes>
  );
}
