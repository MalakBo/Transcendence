// color: "primary" (burgundy) or "white"
export function EmButton({ color = "primary", children, ...props }) {
    return (
        <button className={`em-button em-button-${color}`} {...props}>
            {children}
        </button>
    );
}
