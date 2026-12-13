import Cookies from "js-cookie";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, User } from "lucide-react";
import { validateForm, validationRules } from "../services/ValidateAuth.js";
import { startGoogleAuth } from "../../../services/authService.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import { AuthLayout } from "../../../components/ui/AuthLayout";
import { Logo } from "../../../components/ui/Logo";
import { Title } from "../../../components/ui/Title";
import { EmInput } from "../../../components/ui/EmInput";
import { PasswordInput } from "../../../components/ui/PasswordInput";
import { EmButton } from "../../../components/ui/EmButton";
import { GoogleButton } from "../../../components/ui/GoogleButton";
import { Divider } from "../../../components/ui/Divider";
import { Alert } from "../../../components/ui/Alert";

export function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [retypePassword, setRetypePassword] = useState("");
    const [ApiError, setApiError] = useState("");
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();
    const { signup } = useAuth();

    const role = Cookies.get("userRole");
    useEffect(() => {
        if (!role) {
            navigate("/get-started", { replace: true });
        }
    }, [role, navigate]);

    function redirectByRole(userRole) {
        if (userRole === "PROVIDER") {
            navigate("/provider/home", { replace: true });
        } else if (userRole === "ORGANIZER") {
            navigate("/organizer/home", { replace: true });
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const values = { name, email, password, retypePassword, role };
        const validationErrors = validateForm(values, validationRules);

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            const response = await signup({ name, email, password, role });
            redirectByRole(response.data.user.role);
        } catch (error) {
            setApiError(error.message);
        }
    }

    const roleName = role === "PROVIDER" ? "Provider" : "Organizer";

    return (
        <AuthLayout
            image="/images/auth/signup.jpg"
            title="Plan, book and celebrate together."
            text="Join organizers and providers who bring events to life."
        >
            <Logo />
            <Title title="Create your account" subtitle={`You are signing up as ${roleName}.`} />

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <EmInput
                    label="Name"
                    name="name"
                    autoComplete="name"
                    icon={User}
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={errors.name}
                />
                <EmInput
                    label="Email"
                    name="email"
                    autoComplete="username"
                    icon={Mail}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    error={errors.email}
                />
                <PasswordInput
                    label="Password"
                    name="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    error={errors.password}
                />
                <PasswordInput
                    label="Retype password"
                    name="retypePassword"
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={retypePassword}
                    onChange={(event) => setRetypePassword(event.target.value)}
                    error={errors.retypePassword}
                />

                {ApiError && <Alert>{ApiError}</Alert>}

                <EmButton type="submit">Sign up</EmButton>
                <Divider text="or" />
                <GoogleButton onClick={startGoogleAuth} />
            </form>

            <p style={{ textAlign: "center", color: "var(--em-text-light)" }}>
                Already have an account?{" "}
                <Link to="/profile/login" style={{ color: "var(--em-primary)", fontWeight: 600 }}>Log in</Link>
                {" · "}
                <Link to="/get-started" style={{ color: "var(--em-primary)", fontWeight: 600 }}>Change role</Link>
            </p>
        </AuthLayout>
    );
}
