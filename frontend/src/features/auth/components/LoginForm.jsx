import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Mail } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { loginGoogleAuth } from "../../../services/authService.js";
import { AuthLayout } from "../../../components/ui/AuthLayout";
import { Logo } from "../../../components/ui/Logo";
import { Title } from "../../../components/ui/Title";
import { EmInput } from "../../../components/ui/EmInput";
import { PasswordInput } from "../../../components/ui/PasswordInput";
import { EmButton } from "../../../components/ui/EmButton";
import { GoogleButton } from "../../../components/ui/GoogleButton";
import { Divider } from "../../../components/ui/Divider";
import { Alert } from "../../../components/ui/Alert";

export function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { login } = useAuth();

    function redirectByRole(role) {
        if (role === "PROVIDER") {
            navigate("/provider/home");
        } else {
            navigate("/organizer/home");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!email || !password) {
            setError("Please fill in all fields");
            return;
        }

        try {
            const response = await login({ email, password });
            redirectByRole(response.data.user.role);
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <AuthLayout
            image="/images/auth/login.jpg"
            title="Your next event is waiting."
            text="Find trusted providers and plan every detail in one place."
        >
            <Logo />
            <Title title="Welcome back" subtitle="Log in to continue to your account." />

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <EmInput
                    label="Email"
                    name="email"
                    autoComplete="username"
                    icon={Mail}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                <PasswordInput
                    label="Password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />

                {error && <Alert>{error}</Alert>}

                <EmButton type="submit">Log in</EmButton>
                <Divider text="or" />
                <GoogleButton onClick={loginGoogleAuth} />
            </form>

            <p style={{ textAlign: "center", color: "var(--em-text-light)" }}>
                Don't have an account?{" "}
                <Link to="/get-started" style={{ color: "var(--em-primary)", fontWeight: 600 }}>Sign up</Link>
            </p>
        </AuthLayout>
    );
}
