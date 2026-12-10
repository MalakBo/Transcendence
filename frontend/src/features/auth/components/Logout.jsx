import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/button";

export function Logout({ className, onLogout }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        onLogout?.();
        navigate("/landing");
    }

    return (
        <Button variant="ghost" className={className} onClick={handleLogout}>
            Logout
        </Button>
    );
}