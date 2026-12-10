import { ArrowRight } from "lucide-react";

export function RoleCard({ image, title, description, onClick }) {
    return (
        <button type="button" className="em-role-card" onClick={onClick}>
            <img src={image} alt={title} />
            <div className="em-role-card-text">
                <h2>
                    {title}
                    <ArrowRight size={22} />
                </h2>
                <p>{description}</p>
            </div>
        </button>
    );
}
