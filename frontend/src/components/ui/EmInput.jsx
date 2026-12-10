// icon: a lucide icon, for example Mail or User
export function EmInput({ label, icon: Icon, error, ...props }) {
    return (
        <div className={error ? "em-input em-input-error" : "em-input"}>
            <label htmlFor={props.name}>{label}</label>
            <div className="em-input-box">
                {Icon && <Icon className="em-input-icon" />}
                <input id={props.name} {...props} />
            </div>
            {error && <span className="em-input-message">{error}</span>}
        </div>
    );
}
