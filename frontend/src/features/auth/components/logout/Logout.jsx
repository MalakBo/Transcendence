import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { Button } from "../../../../components/ui/button";

export function Logout({ className, onLogout }) {
    const navigate = useNavigate();
    const { logout } = useAuth();

    async function handleLogout() {
        await logout();
        onLogout?.();
        navigate("/", { replace: true });
    }

    return (
        <Button variant="ghost" className={className} onClick={handleLogout}>
            Logout
        </Button>
    );
}