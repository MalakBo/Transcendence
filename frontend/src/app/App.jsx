import { Routes, Route, Navigate } from "react-router-dom";

import ProviderListPage from "../features/providers/pages/ProviderListPage";
import EventListPage from "../features/providers/pages/EventListPage";

import { LoginForm } from "../features/auth/components/form/LoginForm";
import { SignUp } from "../features/auth/components/form/SignUp";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import { ListFriends } from "../features/friends/pages/friendsList";
import { FriendRequests } from "../features/friends/pages/friendsRequest";

import { AppLayout } from "../components/layout/AppLayout";

function Placeholder({ title }) {
    return (
        <main>
            <h1>{title}</h1>
            {/* <p>EventMatch <br/> {title} module</p> */}
        </main>
    );
}

export default function App() {
    return (
        <Routes>
            {/* Guest routes, if a user is authenticated they shouldnt have access to it */}
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginForm />} />
                <Route path="/signup" element={<SignUp />} />
            </Route>

            {/* Should be just authenticated */}
            <Route element={<ProtectedRoute/>}>
                <Route path="/notAllowed" element={<Placeholder title="You are not allowed" />} />
                <Route element={<AppLayout />}>
                    <Route path="/friends" element={<ListFriends />} />
                    <Route path="/requests" element={<FriendRequests />} />
                    <Route path="/bookings" element={<Placeholder title="Bookings" />} />
                    <Route path="/chat" element={<Placeholder title="Chat" />} />
                </Route>
            </Route>
            

            {/* Protected routes */}
            {/* Provider: */}
            <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ADMIN"]} />}>
                <Route path="/" element={<Navigate to="/events" replace />} />
                <Route path="/events" element={<EventListPage />} />
            </Route>
            {/* organizer: */}
            <Route element={<ProtectedRoute allowedRoles={["ORGANIZER", "ADMIN"]} />}>
                <Route path="/" element={<Navigate to="/services" replace />} />
            <Route path="/services" element={<ProviderListPage />} />
            </Route>
            <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
    );
}