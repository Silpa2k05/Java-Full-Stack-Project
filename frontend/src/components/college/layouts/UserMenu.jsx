import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaChevronDown, FaSignOutAlt, FaBell, FaProjectDiagram, FaKey } from "react-icons/fa";
import "./UserMenu.css";

const menuItems = [
    { label: "Profile", path: "/profile" },
    { label: "Social Feed", path: "/feed" },
    { label: "Projects & Teammates", path: "/projects" },
    { label: "Research & Hackathons", path: "/research-events" },
    { label: "Notifications", path: "/notifications" },
    { label: "Change Password", path: "/change-password" }
];

export default function UserMenu() {
    const [open, setOpen] = useState(false);
    const [userName, setUserName] = useState("");
    const [role, setRole] = useState("");
    const navigate = useNavigate();
    const menuRef = useRef(null);

    useEffect(() => {
        setUserName(localStorage.getItem("userName") || "User");
        setRole(localStorage.getItem("userRole") || "");
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        window.addEventListener("click", handleClickOutside);
        return () => window.removeEventListener("click", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
        navigate("/login");
    };

    const handleNavigate = (path) => {
        setOpen(false);
        navigate(path);
    };

    return (
        <div className="user-menu" ref={menuRef}>
            <button className="user-button" onClick={() => setOpen(!open)}>
                <span className="user-avatar">
                    <FaUserCircle />
                </span>
                <span className="user-text">
                    <strong>{userName}</strong>
                    <small>{role?.replace(/^ROLE_/, "") || "Member"}</small>
                </span>
                <FaChevronDown className={`user-chevron ${open ? "open" : ""}`} />
            </button>

            {open && (
                <div className="user-dropdown">
                    {menuItems.map((item) => (
                        <button key={item.path} onClick={() => handleNavigate(item.path)}>
                            {item.label}
                        </button>
                    ))}
                    <div className="dropdown-divider" />
                    <button className="logout-button" onClick={handleLogout}>
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            )}
        </div>
    );
}
