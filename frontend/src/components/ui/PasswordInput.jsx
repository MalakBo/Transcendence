import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export function PasswordInput({ label, error, ...props }) {
    const [show, setShow] = useState(false);

    return (
        <div className={error ? "em-input em-input-error" : "em-input"}>
            <label htmlFor={props.name}>{label}</label>
            <div className="em-input-box">
                <Lock className="em-input-icon" />
                <input id={props.name} type={show ? "text" : "password"} {...props} />
                <button type="button" className="em-input-eye" onClick={() => setShow(!show)}>
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {error && <span className="em-input-message">{error}</span>}
        </div>
    );
}
