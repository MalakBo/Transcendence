import { Routes, Route, Navigate } from "react-router-dom";

import { LoginForm } from "../features/auth/components/form/LoginForm";
import { SignUp } from "../features/auth/components/form/SignUp";
import { MyEvents } from "../features/events/components/MyEvents";

import BookingsPage from "../features/bookings/pages/BookingsPage";
import BookingRequestPage from "../features/bookings/pages/BookingRequestPage";

import ProviderListPage from "../features/providers/pages/ProviderListPage";
import EventListPage from "../features/providers/pages/EventListPage";
import ProviderDetailPage from "../features/providers/pages/ProviderDetailPage";
import MyProviderProfilePage from "../features/providers/pages/MyProviderProfilePage";

import { ListFriends } from "../features/friends/pages/friendsList";
import { FriendRequests } from "../features/friends/pages/friendsRequest";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import { AppLayout } from "../components/layout/AppLayout";

import { SendRequestButton } from "../features/friends/components/SendRequestButton";
import ChatPage from "../features/chat/pages/ChatPage";
import ConversationPage from "../features/chat/pages/ConversationPage";

function Placeholder({ title }) {
    return (
        <main>
            <h1>{title}</h1>
        </main>
    );
}

export default function App() {
    return (
        <Routes>
            {/* Public */}
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginForm />} />
                <Route path="/signup" element={<SignUp />} />
            </Route>

            {/* Authenticated users */}
            <Route element={<ProtectedRoute />}>
                <Route path="/notAllowed" element={<Placeholder title="You are not allowed" />} />
                <Route path="*" element={<Placeholder title="Page not found" />} />
                <Route element={<AppLayout />}>
                    {/* add navbar to your page  */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER"]} />}>
                        <Route path="/friends" element={<ListFriends />} />
                        <Route path="/friends/requests" element={<FriendRequests />} />
                        <Route path="/bookings" element={<BookingsPage />} />

                        <Route path="/send" element={<SendRequestButton />} />

                        {/* chat */}
                        <Route path="/chat" element={<ChatPage />}>
                        <Route path=":conversationId" element={<ConversationPage />} />
                    </Route>
                    </Route>

                    {/* Provider only */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
                        <Route path="/providers/:id" element={<ProviderDetailPage />} />                  
                        <Route path="/" element={<Navigate to="/events" replace />} />
                        <Route path="/events" element={<EventListPage />} />
                        <Route path="/bookings/request/:eventId" element={<BookingRequestPage />} />
                        <Route path="/providers/me" element={<MyProviderProfilePage />} />
                    </Route>

                    {/* Organizer only*/}
                    <Route element={<ProtectedRoute allowedRoles={["ORGANIZER"]} />}>
                        <Route path="/my-events" element={<MyEvents />} />
                        <Route path="/services" element={<ProviderListPage />} />
                    </Route>

                    {/* Provider directory: everyone */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER", "ADMIN"]} />}>
                        <Route path="/providers" element={<ProviderListPage />} />
                    </Route>
                </Route>
            </Route>
        </Routes>
    );
}