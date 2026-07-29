import { Link } from "react-router-dom";
import { FaLock, FaUserPlus, FaRightToBracket, FaXmark } from "react-icons/fa6";

export default function AuthGateModal({ isOpen, onClose, actionName = "interact with this item" }) {
    if (!isOpen) return null;

    return (
        <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "1rem"
        }}>
            <div style={{
                background: "#ffffff",
                borderRadius: 16,
                maxWidth: 440,
                width: "100%",
                padding: "2rem",
                position: "relative",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
                textAlign: "center"
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: "absolute",
                        top: "1rem",
                        right: "1rem",
                        border: "none",
                        background: "none",
                        fontSize: "1.2rem",
                        color: "#64748b",
                        cursor: "pointer"
                    }}
                >
                    <FaXmark />
                </button>

                <div style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                    color: "#d97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1.2rem auto",
                    fontSize: "1.6rem"
                }}>
                    <FaLock />
                </div>

                <h3 style={{ margin: "0 0 0.5rem 0", color: "#0f172a", fontSize: "1.3rem", fontWeight: 800 }}>
                    Authentication Required
                </h3>

                <p style={{ margin: "0 0 1.5rem 0", color: "#64748b", fontSize: "0.92rem", lineHeight: 1.5 }}>
                    Please <strong>Log In</strong> or <strong>Register</strong> your account to {actionName}, request collaboration, or access project files.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <Link to="/login" style={{ textDecoration: "none" }}>
                        <button style={{
                            width: "100%",
                            padding: "0.8rem",
                            borderRadius: 10,
                            background: "#d97706",
                            color: "#ffffff",
                            border: "none",
                            fontWeight: 800,
                            fontSize: "0.95rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem"
                        }}>
                            <FaRightToBracket /> Log In to Your Account
                        </button>
                    </Link>

                    <Link to="/register" style={{ textDecoration: "none" }}>
                        <button style={{
                            width: "100%",
                            padding: "0.8rem",
                            borderRadius: 10,
                            background: "#eff6ff",
                            color: "#1d4ed8",
                            border: "1px solid #bfdbfe",
                            fontWeight: 800,
                            fontSize: "0.95rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem"
                        }}>
                            <FaUserPlus /> Register New Account
                        </button>
                    </Link>

                    <button
                        onClick={onClose}
                        style={{
                            background: "none",
                            border: "none",
                            color: "#94a3b8",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            marginTop: "0.4rem"
                        }}
                    >
                        Continue Browsing Publicly
                    </button>
                </div>
            </div>
        </div>
    );
}
