
import { Routes, Route, Navigate } from "react-router-dom";

import { LoginForm } from "../features/auth/components/form/LoginForm";
import { SignUp } from "../features/auth/components/form/SignUp";
import { MyEvents } from "../features/events/components/MyEvents.jsx";
import { CreateEvent } from "../features/events/components/createEvent.jsx"
import { OrganizerProfile } from "../features/events/components/getprofile.jsx"
import { EditProfile } from "../features/events/components/editProfile.jsx"
import { EditEvent } from "../features/events/components/editEvent.jsx"
import { ViewEvent } from "../features/events/components/viewEvent.jsx"

import BookingsPage from "../features/bookings/pages/BookingsPage";
import BookingRequestPage from "../features/bookings/pages/BookingRequestPage";

import ProviderListPage from "../features/providers/pages/ProviderListPage";
import EventListPage from "../features/providers/pages/EventListPage";
import ProviderDetailPage from "../features/providers/pages/ProviderDetailPage";
import MyProviderProfilePage from "../features/providers/pages/MyProviderProfilePage";


import ProtectedRoute from "./ProtectedRoute";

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
        {/* <Route path="/events" element={<EventListPage />} /> */}
      </Route>

      {/* Provider-only routes */}
      <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
        <Route path="/providers/me" element={<MyProviderProfilePage />} />
      </Route>

      {/* Organizer and admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["ORGANIZER", "ADMIN"]} />}>
        <Route path="organizer/my-events" element={<MyEvents />} /> {/*check done*/}
        <Route path="/create-event" element={<CreateEvent />} /> 
        <Route path="/services" element={<ProviderListPage />} /> {/*check done*/}
        <Route path="/organizer/me" element={<OrganizerProfile />} /> {/*check done*/}
        <Route path="/organizer/edit-profile" element={<EditProfile />} />
        <Route path="/organizer/edit-event/:id" element={<EditEvent />} />
        <Route path="/events" element={<EventListPage />} />
        <Route path="/view-event/:id" element={<ViewEvent />} />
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
