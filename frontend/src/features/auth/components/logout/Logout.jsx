import { useAuth } from "../../../../context/AuthContext";
import { Button } from "../../../../components/ui/button";

export function Logout({ className, onLogout }) {
    const { logout } = useAuth();

    async function handleLogout() {
        await logout();
        onLogout?.();
        window.location.replace("/");
    }

    return (
        <Button variant="ghost" className={className} onClick={handleLogout}>
            Logout
        </Button>
    );
}