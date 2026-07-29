import { Link, useLocation } from "react-router-dom";
import { FaLaptopCode, FaMagnifyingGlass, FaComments, FaRocket, FaBookOpen } from "react-icons/fa6";
import UserMenu from "../college/layouts/UserMenu";
import "./TopNavbar.css";

export default function TopNavbar() {
    const location = useLocation();

    return (
        <header className="top-navbar">
            <Link to="/" className="nav-brand">
                <div className="brand-icon-box">
                    <FaLaptopCode />
                </div>
                <span>InnovateHub</span>
            </Link>

            <div className="nav-search-wrapper">
                <span className="nav-search-icon">
                    <FaMagnifyingGlass />
                </span>
                <input
                    type="text"
                    className="nav-search-input"
                    placeholder="Search project ideas, technologies, mentors..."
                />
            </div>

            <div className="nav-links-group">
                <Link
                    to="/feed"
                    className={`nav-item-link ${location.pathname === "/feed" ? "active" : ""}`}
                >
                    <FaComments /> Social Feed
                </Link>

                <Link
                    to="/projects"
                    className={`nav-item-link ${location.pathname === "/projects" ? "active" : ""}`}
                >
                    <FaRocket /> Projects
                </Link>

                <Link
                    to="/research-events"
                    className={`nav-item-link ${location.pathname === "/research-events" ? "active" : ""}`}
                >
                    <FaBookOpen /> Research & Events
                </Link>

                <UserMenu />
            </div>
        </header>
    );
}
