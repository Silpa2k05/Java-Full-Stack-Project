import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FaBars, FaXmark } from "react-icons/fa6";
import mitsLogo from "../../../assets/mits-logo.png";
import UserMenu from "./UserMenu";
import "./Navbar.css";

function addRipple(e) {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "ripple-span";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
}

export default function Navbar({ toggleSidebar }) {
    const [currentTime, setCurrentTime] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    const role = (localStorage.getItem("userRole") || "").toUpperCase();
    const portalRoleLabel = role ? `${role} PORTAL` : "MITS PORTAL";

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(
                now.toLocaleString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                })
            );
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="navbar">
            <div className="navbar-left">
                <button
                    className="menu-btn"
                    onClick={toggleSidebar}
                    aria-label="Toggle sidebar"
                >
                    <FaBars />
                </button>

                <Link to="/" className="portal-logo-area">
                    <img src={mitsLogo} alt="MITS logo" className="portal-logo" />
                </Link>

                <div className="portal-role-badge">
                    {portalRoleLabel}
                </div>
            </div>

            <div className="navbar-right">
                <div className="clock">
                    {currentTime}
                </div>

                <UserMenu />

                <button
                    className="hamburger-btn"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                    type="button"
                >
                    {menuOpen ? <FaXmark /> : <FaBars />}
                </button>

                {/* Mobile Popup Top-Right Menu */}
                <div className={`mobile-menu ${menuOpen ? "open" : ""}`} role="menu">
                    <ul>
                        <li role="none"><Link role="menuitem" to="/" onClick={closeMenu}>Home</Link></li>
                        <li role="none"><Link role="menuitem" to="/explore-projects" onClick={closeMenu}>Public Projects</Link></li>
                        <li role="none"><Link role="menuitem" to="/explore-research" onClick={closeMenu}>Public Research</Link></li>
                        <li role="none"><Link role="menuitem" to="/explore-feed" onClick={closeMenu}>Community Feed</Link></li>
                        <li role="none"><Link role="menuitem" to="/profile" onClick={closeMenu}>My Profile</Link></li>
                    </ul>
                </div>
            </div>

            {menuOpen && <div className="mobile-menu-backdrop" onClick={closeMenu} aria-hidden="true" />}
        </header>
    );
}