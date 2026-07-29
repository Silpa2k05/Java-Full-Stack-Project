import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaXmark, FaUser, FaFolderOpen, FaMicroscope, FaBell, FaKey, FaRightFromBracket, FaChevronDown, FaBuilding, FaUserGear } from "react-icons/fa6";
import mitsLogo from "../../assets/mits-logo.png";
import "../../pages/Home.css";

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

export default function PublicHeader() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const isLoggedIn = Boolean(localStorage.getItem("token") || localStorage.getItem("userRole"));
    const userName = localStorage.getItem("userName") || "User Profile";
    const userRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
    const userId = localStorage.getItem("userId") || "1";
    const userCode = localStorage.getItem("userCode") || localStorage.getItem("studentId") || localStorage.getItem("facultyId") || localStorage.getItem("clientId") || userId;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const closeMenu = () => {
        setMenuOpen(false);
        setProfileDropdownOpen(false);
    };

    const handleLogout = () => {
        localStorage.clear();
        closeMenu();
        navigate("/");
        window.location.reload();
    };

    const isActive = (path) => location.pathname === path;

    const myProfilePath = `/profile/${userRole.toLowerCase()}/${userCode}`;

    return (
        <header className="home-page" style={{ minHeight: "auto", animation: "none", opacity: 1, background: "transparent" }}>
            <nav className={scrolled ? "scrolled" : ""}>
                <Link to="/" className="logo-area" onClick={closeMenu}>
                    <img src={mitsLogo} alt="MITS logo" />
                </Link>

                <ul className="nav-links">
                    <li><Link to="/" className={isActive("/") ? "active" : ""}>Home</Link></li>
                    <li><Link to={isLoggedIn ? "/projects" : "/explore-projects"} className={isActive("/explore-projects") || isActive("/projects") ? "active" : ""}>Projects</Link></li>
                    <li><Link to={isLoggedIn ? "/research-events" : "/explore-research"} className={isActive("/explore-research") || isActive("/research-events") ? "active" : ""}>Research & Publications</Link></li>
                    <li><Link to={isLoggedIn ? "/feed" : "/explore-feed"} className={isActive("/explore-feed") || isActive("/feed") ? "active" : ""}>Updates</Link></li>
                </ul>

                <div className="nav-buttons">
                    {!isLoggedIn ? (
                        <>
                            <Link to="/login">
                                <button className="login-btn ripple-btn" onClick={addRipple} type="button">
                                    Login
                                </button>
                            </Link>
                            <Link to="/register">
                                <button className="register-btn ripple-btn" onClick={addRipple} type="button">
                                    Register
                                </button>
                            </Link>
                        </>
                    ) : (
                        <div style={{ position: "relative" }}>
                            <button
                                className="login-btn ripple-btn"
                                onClick={() => setProfileDropdownOpen((o) => !o)}
                                type="button"
                                style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 1.1rem", borderRadius: "999px" }}
                            >
                                <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#d90429", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "0.75rem" }}>
                                    {userName.charAt(0).toUpperCase()}
                                </span>
                                <span style={{ fontWeight: 700 }}>{userName}</span>
                                <FaChevronDown style={{ fontSize: "0.75rem", marginLeft: "0.2rem" }} />
                            </button>

                            {profileDropdownOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 8px)",
                                        right: 0,
                                        width: "240px",
                                        background: "#ffffff",
                                        border: "1.5px solid #e3e3e3",
                                        borderRadius: "14px",
                                        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.12)",
                                        padding: "8px 0",
                                        zIndex: 1200
                                    }}
                                >
                                    <div style={{ padding: "10px 18px", borderBottom: "1px solid #e3e3e3", marginBottom: "4px" }}>
                                        <div style={{ fontWeight: 800, color: "#111111", fontSize: "0.95rem" }}>{userName}</div>
                                        <span style={{ display: "inline-block", background: "#fee2e2", color: "#d90429", fontSize: "0.72rem", fontWeight: 800, padding: "2px 8px", borderRadius: "4px", marginTop: "4px" }}>
                                            {userRole}
                                        </span>
                                    </div>

                                    <Link to={myProfilePath} onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                        <FaUser style={{ color: "#d90429" }} /> My Profile
                                    </Link>

                                    <Link to="/projects" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                        <FaFolderOpen style={{ color: "#d90429" }} /> Manage My Projects
                                    </Link>

                                    <Link to="/research-events" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                        <FaMicroscope style={{ color: "#d90429" }} /> Manage My Research
                                    </Link>

                                    <Link to="/notifications" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                        <FaBell style={{ color: "#d90429" }} /> Notifications
                                    </Link>

                                    <Link to="/change-password" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                        <FaKey style={{ color: "#d90429" }} /> Change Password
                                    </Link>

                                    {(userRole.includes("DEPT") || userRole.includes("DEPARTMENT")) && (
                                        <Link to="/department/dashboard" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                            <FaBuilding style={{ color: "#d90429" }} /> Department Admin Portal
                                        </Link>
                                    )}

                                    {(userRole.includes("ADMIN") || userRole.includes("COLLEGE")) && (
                                        <Link to="/college/dashboard" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#141414", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
                                            <FaUserGear style={{ color: "#d90429" }} /> College Admin Portal
                                        </Link>
                                    )}

                                    <button
                                        onClick={handleLogout}
                                        style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", color: "#d90429", width: "100%", background: "none", border: "none", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", borderTop: "1px solid #e3e3e3", marginTop: "4px" }}
                                    >
                                        <FaRightFromBracket /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <button
                    className="hamburger-btn"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                    aria-haspopup="true"
                    type="button"
                >
                    {menuOpen ? <FaXmark /> : <FaBars />}
                </button>

                {/* Mobile Popup Menu */}
                <div className={`mobile-menu ${menuOpen ? "open" : ""}`} role="menu">
                    <ul>
                        <li role="none"><Link role="menuitem" to="/" onClick={closeMenu}>Home</Link></li>
                        <li role="none"><Link role="menuitem" to={isLoggedIn ? "/projects" : "/explore-projects"} onClick={closeMenu}>Projects</Link></li>
                        <li role="none"><Link role="menuitem" to={isLoggedIn ? "/research-events" : "/explore-research"} onClick={closeMenu}>Research & Publications</Link></li>
                        <li role="none"><Link role="menuitem" to={isLoggedIn ? "/feed" : "/explore-feed"} onClick={closeMenu}>Updates</Link></li>
                    </ul>
                    <div className="mobile-menu-buttons">
                        {!isLoggedIn ? (
                            <>
                                <Link to="/login" onClick={closeMenu}>
                                    <button className="login-btn ripple-btn" onClick={addRipple} type="button">Login</button>
                                </Link>
                                <Link to="/register" onClick={closeMenu}>
                                    <button className="register-btn ripple-btn" onClick={addRipple} type="button">Register</button>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to={myProfilePath} onClick={closeMenu}>
                                    <button className="login-btn ripple-btn" style={{ width: "100%" }} type="button">My Profile ({userName})</button>
                                </Link>
                                <button className="register-btn ripple-btn" onClick={handleLogout} style={{ width: "100%", marginTop: "8px" }} type="button">Logout</button>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {(menuOpen || profileDropdownOpen) && <div className="mobile-menu-backdrop" onClick={closeMenu} aria-hidden="true" />}
        </header>
    );
}
