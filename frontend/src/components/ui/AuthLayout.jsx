// Photo on the left, form on the right (photo is hidden on phones)
export function AuthLayout({ image, title, text, children }) {
    return (
        <div className="em-auth">
            <div className="em-auth-picture" style={{ backgroundImage: `url(${image})` }}>
                <h2>{title}</h2>
                <p>{text}</p>
            </div>
            <div className="em-auth-form">{children}</div>
        </div>
    );
}
