import Cookies from "js-cookie";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "../../../components/ui/Logo";
import { Title } from "../../../components/ui/Title";
import { RoleCard } from "../../../components/ui/RoleCard";
import { Footer } from "../../../components/layout/Footer";

export default function GetStarted() {
    const navigate = useNavigate();

    function chooseRole(role) {
        Cookies.set("userRole", role, {
            expires: 1 / 144, // 10 minutes (1 day / 144)
            sameSite: "lax",
            secure: window.location.protocol === "https:",
            path: "/",
        });
        navigate("/profile/signup");
    }

    return (
        <div className="em-auth-page" style={{ background: "var(--background)" }}>
            <div style={{ flex: 1, padding: "32px 24px" }}>
            <Logo />

            <div style={{ maxWidth: 820, margin: "40px auto 0", display: "flex", flexDirection: "column", gap: 32, textAlign: "center" }}>
                <Title title="Join EventMeet as..." subtitle="Choose how you want to use the platform." />

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
                    <RoleCard
                        image="/images/auth/organizer.jpg"
                        title="Organizer"
                        description="I plan events and look for great providers."
                        onClick={() => chooseRole("ORGANIZER")}
                    />
                    <RoleCard
                        image="/images/auth/provider.jpg"
                        title="Provider"
                        description="I offer services like photography, catering or music."
                        onClick={() => chooseRole("PROVIDER")}
                    />
                 </div>

                <p style={{ color: "var(--muted-foreground)" }}>
                    Already have an account?{" "}
                    <Link to="/profile/login" style={{ color: "var(--primary)", fontWeight: 600 }}>Log in</Link>
                </p>
            </div>
            </div>
            <Footer />
        </div>
    );
}