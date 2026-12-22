import { Footer } from "../layout/Footer";

export function AuthLayout({ image, title, text, children }) {
    return (
        <div className="em-auth-page">
            <div className="em-auth">
                <div className="em-auth-picture" style={{ backgroundImage: `url(${image})` }}>
                    <h2>{title}</h2>
                    <p>{text}</p>
                </div>
                <div className="em-auth-form">{children}</div>
            </div>
            <Footer />
        </div>
    );
}
