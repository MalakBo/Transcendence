
// import { Routes, Route, Navigate } from "react-router-dom";

// import { LoginForm } from "../features/auth/components/form/LoginForm";
// import { SignUp } from "../features/auth/components/form/SignUp";
// import GetStarted from "../features/auth/pages/getStarted";

// import AdminUsersPage from "../features/admin/pages/AdminUsersPage";


// // Organizer event management
// // import { MyEvents } from "../features/events/components/MyEvents.jsx";
// import { CreateEvent } from "../features/events/pages/createEvent.jsx";
// import { OrganizerProfile } from "../features/events/pages/getprofile.jsx";
// import { EditProfile } from "../features/events/components/editProfile.jsx";
// import { EditEvent } from "../features/events/components/editEvent.jsx";
// import { ViewEvent } from "../features/events/pages/viewEvent.jsx";
// import { OrganizerHome } from "../features/events/pages/home.jsx"

// // Bookings
// import BookingsPage from "../features/bookings/pages/BookingsPage";
// import BookingRequestPage from "../features/bookings/pages/BookingRequestPage";

// // Providers
// import ProviderListPage from "../features/providers/pages/ProviderListPage";
// import EventListPage from "../features/providers/pages/EventListPage";
// import ProviderDetailPage from "../features/providers/pages/ProviderDetailPage";
// import MyProviderProfilePage from "../features/providers/pages/MyProviderProfilePage";
// import ProviderHomePage from "../features/providers/pages/ProviderHomePage";

// // Friends
// import { ListFriends } from "../features/friends/pages/friendsList";
// import { FriendRequests } from "../features/friends/pages/friendsRequest";
// import { SendRequestButton } from "../features/friends/components/SendRequestButton";

// // Chat
// import ChatPage from "../features/chat/pages/ChatPage";
// import ConversationPage from "../features/chat/pages/ConversationPage";

// // Route protection and layout
// import ProtectedRoute from "./ProtectedRoute";
// import GuestRoute from "./GuestRoute";
// import { AppLayout } from "../components/layout/AppLayout";

// import LandingPage from "../features/landing/pages/LandingPage";
// import { useAuth } from "../context/AuthContext";

// function HomePage() {
//     const { user, loading } = useAuth();

//     if (loading) {
//         return <p>Loading...</p>;
//     }

//     if (!user) {
//         return <LandingPage />;
//     }

//     if (user.role === "PROVIDER") {
//         return <Navigate to="/provider/home" replace />;
//     }
//     //fatima
//     if (user.role === "ORGANIZER") {
//         return <Navigate to="/my-events" replace />;
//     }

//     if (user.role === "ADMIN") {
//         return <Navigate to="/providers" replace />;
//     }

//     return <Navigate to="/notAllowed" replace />;
// }

// function Placeholder({ title }) {
//     return (
//         <main>
//             <h1>{title}</h1>
//         </main>
//     );
// }
// // by basma
// function HomeRedirect()
// {
//     const { user } = useAuth();

//     if(user?.role == "ADMIN")
//     {
//         return <Navigate to="/admin/users" replace />;
//     }

//     if(user?.role == "PROVIDER")
//     {
//         return <Navigate to="/events" replace />;
//     }
//     if(user?.role == "ORGANIZER")
//     {
//         return <Navigate to="/my-events" replace />;
//     }
//     return <Navigate to="/notAllowed" replace />;
// }

// export default function App() {
//     return (
//         <Routes>
//             {/* Public routes */}
//             <Route path="/profile/login" element={<LoginForm />} />
//             <Route path="/profile/signup" element={<SignUp />} />
//             <Route path="/" element={<HomePage />} />
//             <Route path="/landing" element={<Navigate to="/" replace />} />
//             <Route element={<GuestRoute />}>
//                 <Route path="/login" element={<LoginForm />} />
//                 <Route path="/signup" element={<SignUp />} />
//             </Route>
//             {/* Authenticated users */}
//             <Route element={<ProtectedRoute />}>
//                 <Route path="/notAllowed" element={<Placeholder title="You are not allowed" />} />

//                 <Route element={<AppLayout />}>
//                 {/* by basma */}
//                 <Route path="/" element={<HomeRedirect />} />
//                     {/* Friends, bookings ,chat and provider details */}
//                     <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER"]} />}>
//                         <Route path="/friends" element={<ListFriends />} />
//                         <Route path="/friends/requests" element={<FriendRequests />} />
//                         <Route path="/bookings" element={<BookingsPage />} />
//                         <Route path="/send" element={<SendRequestButton />} />
//                         <Route path="/providers/:id" element={<ProviderDetailPage />} />

//                         <Route path="/chat" element={<ChatPage />}>
//                             <Route path=":conversationId" element={<ConversationPage />} />
//                         </Route>
//                     </Route>

//                     {/* Admin routes */}
//                     <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
//                         <Route path="/admin/users" element={<AdminUsersPage />}/>
//                         </Route>

//                     {/* Provider routes */}
//                     <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
//                         <Route path="/provider/home" element={<ProviderHomePage />} />
//                         <Route path="/events" element={<EventListPage />}/>
//                         <Route path="/providers/me" element={<MyProviderProfilePage />} />
//                         <Route path="/bookings/request/:eventId" element={<BookingRequestPage />} />

//                         <Route path="/providers/me" element={<MyProviderProfilePage />} />
//                     </Route>


//                     {/* Organizer routes */}
//                     <Route element={<ProtectedRoute allowedRoles={["ORGANIZER"]} />}>
//                         <Route path="/" element={<Navigate to="/my-events" replace />} />
//                         <Route path="/my-events" element={<MyEvents />} />
//                         <Route path="/create-event" element={<CreateEvent />} />
//                         <Route path="/services" element={<ProviderListPage />} />
//                         <Route path="/bookings/request/service/:providerServiceId" element={<BookingRequestPage />} />
//                         <Route path="/organizer/me" element={<OrganizerProfile />} />
//                         <Route path="/organizer/edit-profile" element={<EditProfile />} />
//                         <Route path="/organizer/edit-event/:id" element={<EditEvent />} />

//                         <Route path="/view-event/:id" element={<ViewEvent />} />
//                         <Route path="/home" element={<OrganizerHome />} />
//                     </Route>


//                     {/* Provider directory: all authenticated roles */}
//                     <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER", "ADMIN"]} />}>
//                         <Route path="/providers" element={<ProviderListPage />} />
//                     </Route>
//                 </Route>

//                 {/* Page not found */}
//                 <Route path="*" element={<Placeholder title="Page not found" />} />
//             </Route>
//         </Routes>
//     );
// }
// Legal pages
import PrivacyPolicyPage from "../features/legal/pages/PrivacyPolicyPage";
import TermsOfServicePage from "../features/legal/pages/TermsOfServicePage";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Authentication
import { LoginForm } from "../features/auth/components/LoginForm";
import { SignUp } from "../features/auth/components/SignUp";
import GetStarted from "../features/auth/pages/getStarted";

// Landing page
import LandingPage from "../features/landing/pages/LandingPage";

// Organizer event management
import { MyEvents } from "../features/events/components/MyEvents.jsx";
import { CreateEvent } from "../features/events/pages/createEvent.jsx";
import { OrganizerProfile } from "../features/events/pages/getprofile.jsx";
import { EditProfile } from "../features/events/components/editProfile.jsx";
import { EditEvent } from "../features/events/components/editEvent.jsx";
import { ViewEvent } from "../features/events/pages/viewEvent.jsx";
import { OrganizerHome } from "../features/events/pages/home.jsx";

// Bookings
import BookingsPage from "../features/bookings/pages/BookingsPage";
import BookingRequestPage from "../features/bookings/pages/BookingRequestPage";

// Admin
import AdminUsersPage from "../features/admin/pages/AdminUsersPage";

// Providers
import ProviderListPage from "../features/providers/pages/ProviderListPage";
import EventListPage from "../features/providers/pages/EventListPage";
import ProviderDetailPage from "../features/providers/pages/ProviderDetailPage";
import MyProviderProfilePage from "../features/providers/pages/MyProviderProfilePage";
import ProviderHomePage from "../features/providers/pages/ProviderHomePage";

// Friends
import { ListFriends } from "../features/friends/pages/friendsList";
import { FriendRequests } from "../features/friends/pages/friendsRequest";
import { SendRequestButton } from "../features/friends/components/SendRequestButton";

// Chat
import ChatPage from "../features/chat/pages/ChatPage";
import ConversationPage from "../features/chat/pages/ConversationPage";

// Route protection and layout
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import { AppLayout } from "../components/layout/AppLayout";

function HomePage() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!user) {
        return <LandingPage />;
    }

    if (user.role === "ADMIN") {
        return <Navigate to="/admin/users" replace />;
    }

    if (user.role === "PROVIDER") {
        return <Navigate to="/provider/home" replace />;
    }

    if (user.role === "ORGANIZER") {
        return <Navigate to="/organizer/home" replace />;
    }

    return <Navigate to="/notAllowed" replace />;
}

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
            {/* Public routes */}
            <Route path="/profile/login" element={<LoginForm />} />
            <Route path="/profile/signup" element={<SignUp />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            {/* Public legal pages */}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route element={<GuestRoute />}>
                <Route path="/get-started" element={<GetStarted />} />
                <Route
                    path="/notAllowed"
                    element={<Placeholder title="No active account uses this Google email. Please sign up first." />}
                />
            </Route>

            {/* Authenticated users */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>

                    {/* Shared Organizer and Provider routes */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER"]} />}>
                        <Route path="/friends" element={<FriendRequests />} />
                        <Route path="/friends/list" element={<ListFriends />} />
                        <Route path="/bookings" element={<BookingsPage />} />
                        <Route path="/send" element={<SendRequestButton />} />
                        <Route path="/providers/:id" element={<ProviderDetailPage />} />
                        <Route path="/chat" element={<ChatPage />}>
                        <Route path=":conversationId" element={<ConversationPage />} />
                    </Route>
                    </Route>

                    {/* Admin routes */}
                    <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                        <Route path="/admin/users" element={<AdminUsersPage />} />
                    </Route>

                    {/* Provider routes */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
                        <Route path="/provider/home" element={<ProviderHomePage />} />
                        <Route path="/events" element={<EventListPage />} />
                        <Route path="/providers/me" element={<MyProviderProfilePage />} />
                        <Route path="/organizer/:id" element={<OrganizerProfile isOwner={false} />} />

                        <Route
                            path="/bookings/request/:eventId"
                            element={<BookingRequestPage />}
                        />
                    </Route>

                    {/* Organizer routes */}
                    <Route element={<ProtectedRoute allowedRoles={["ORGANIZER"]} />}>
                        {/* <Route path="/my-events" element={<MyEvents />} /> */}
                        <Route path="/create-event" element={<CreateEvent />} />
                        <Route path="/services" element={<ProviderListPage />} />

                        <Route
                            path="/bookings/request/service/:providerServiceId"
                            element={<BookingRequestPage />}
                        />

                        <Route path="/organizer/me" element={<OrganizerProfile />} />
                        <Route path="/organizer/edit-profile" element={<EditProfile />} />
                        <Route path="/organizer/edit-event/:id" element={<EditEvent />} />
                        <Route path="/organizer/home" element={<OrganizerHome />} />
                    </Route>

                        {/* Shared event details route */}
                        <Route element={<ProtectedRoute allowedRoles={["ORGANIZER", "PROVIDER"]} />}>
                            <Route path="/view-event/:id" element={<ViewEvent />} />
                        </Route>

                    {/* Provider directory */}
                    <Route element={<ProtectedRoute allowedRoles={["PROVIDER", "ORGANIZER", "ADMIN"]} />}>
                        <Route path="/providers" element={<ProviderListPage />} />
                    </Route>
                </Route>

                {/* Page not found */}
                <Route path="*" element={<Placeholder title="Page not found" />} />
            </Route>
        </Routes>
    );
}
