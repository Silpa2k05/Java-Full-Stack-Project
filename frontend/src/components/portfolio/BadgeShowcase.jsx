import { FaShieldHalved, FaCheck } from "react-icons/fa6";
import "./BadgeShowcase.css";

export default function BadgeShowcase({ badges }) {
    if (!badges || badges.length === 0) {
        return (
            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
                No verified completion badges awarded yet. Complete industrial or faculty mentored projects to earn verified badges.
            </p>
        );
    }

    return (
        <div className="badge-showcase-container">
            {badges.map((ub) => (
                <div key={ub.id} className="badge-card-item">
                    <div
                        className="badge-icon-wrapper"
                        style={{ backgroundColor: ub.badge?.badgeColor || "#a855f7" }}
                    >
                        <FaShieldHalved />
                    </div>
                    <div className="badge-card-content">
                        <h4>{ub.badge?.name || "Verified Completion Badge"}</h4>
                        <p>{ub.badge?.description || "Successfully verified project submission proof."}</p>
                        <span className="badge-issuer-tag">
                            <FaCheck /> Verified by: {ub.issuedBy}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
