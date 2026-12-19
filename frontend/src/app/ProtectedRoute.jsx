import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// function navigateByRole(role) {
//     if (role == "ADMIN")
//         return "/admin/users";
//     if (role === "PROVIDER")
//         return "/events";
//     if (role === "ORGANIZER")
//         return "/services";
//     return "/notAllowed";
// }

function navigateByRole(role) {
    if (role === "ADMIN")
        return "/admin/users";

    if (role === "PROVIDER")
        return "/provider/home";

    if (role === "ORGANIZER")
        return "/organizer/home";

    return "/notAllowed";
}

export default function ProtectedRoute({ allowedRoles }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!user) {
        return <Navigate to="/landing" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={navigateByRole(user.role)} replace />;
    }

    // if (allowedRoles && !allowedRoles.includes(user.role)) {
    //     return <Navigate to="/notAllowed" replace />;
    // }
    return <Outlet />;
}