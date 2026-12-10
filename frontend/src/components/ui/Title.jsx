export function Title({ title, subtitle }) {
    return (
        <div className="em-title">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
        </div>
    );
}
