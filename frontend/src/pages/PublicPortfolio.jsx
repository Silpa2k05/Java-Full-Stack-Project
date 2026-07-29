import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicProfile } from "../api/publicApi";
import PublicHeader from "../components/public/PublicHeader";
import PublicFooter from "../components/public/PublicFooter";
import BadgeShowcase from "../components/portfolio/BadgeShowcase";
import { FaTrophy, FaBolt, FaRocket, FaGithub, FaLinkedin, FaGlobe, FaBookOpen, FaAward, FaPenToSquare, FaCode, FaLaptopCode } from "react-icons/fa6";
import "./PublicPortfolio.css";

export default function PublicPortfolio() {
    const { userRole, userId } = useParams();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loggedInUserCode = localStorage.getItem("userCode") || localStorage.getItem("studentId") || localStorage.getItem("facultyId") || localStorage.getItem("clientId") || localStorage.getItem("userId") || "";
    const loggedInRole = (localStorage.getItem("userRole") || "").toUpperCase();

    useEffect(() => {
        if (userRole && userId) {
            getPublicProfile(userRole, userId)
                .then((res) => setProfile(res.data))
                .catch(() => setError("Profile not found."))
                .finally(() => setLoading(false));
        }
    }, [userRole, userId]);

    if (loading) {
        return (
            <div className="public-page-wrapper">
                <PublicHeader />
                <div style={{ textAlign: "center", padding: "6rem 1rem", color: "#68696c" }}>
                    <h2>Loading Profile...</h2>
                </div>
                <PublicFooter />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="public-page-wrapper">
                <PublicHeader />
                <div style={{ textAlign: "center", padding: "6rem 1rem", color: "#68696c" }}>
                    <h2 style={{ color: "#111111" }}>Profile Not Found</h2>
                    <p>{error || "The requested portfolio profile link is invalid."}</p>
                </div>
                <PublicFooter />
            </div>
        );
    }

    const initials = (profile.displayName || "U").slice(0, 2).toUpperCase();
    const skillsList = profile.skills ? profile.skills.split(",").map((s) => s.trim()) : [];
    const isOwner = String(loggedInUserCode).toLowerCase() === String(profile.userCode || profile.userId).toLowerCase() &&
        loggedInRole.includes((userRole || "").toUpperCase());

    const isDeptOrAdmin = (userRole || "").toUpperCase().includes("DEPT") || (userRole || "").toUpperCase().includes("ADMIN");

    return (
        <div className="public-page-wrapper" style={{ background: "#fafafa" }}>
            <PublicHeader />

            <div className="public-portfolio-container" style={{ maxWidth: "960px", margin: "2rem auto", padding: "0 1rem" }}>
                {/* Header Profile Card */}
                <div className="portfolio-card" style={{ background: "#ffffff", borderRadius: "16px", border: "1.5px solid #e3e3e3", padding: "2rem", boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: "1.5rem" }}>
                    <div className="portfolio-header" style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start", flexWrap: "wrap" }}>
                        <div className="portfolio-avatar" style={{ width: "72px", height: "72px", borderRadius: "14px", background: "#d90429", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "1.8rem" }}>
                            {initials}
                        </div>
                        <div className="portfolio-details" style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                                <div>
                                    <h1 style={{ margin: 0, fontSize: "1.8rem", color: "#111111", fontWeight: "800" }}>{profile.displayName}</h1>
                                    <div style={{ marginTop: "0.4rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                        <span className="portfolio-role-badge" style={{ background: "#fee2e2", color: "#d90429", border: "1px solid #fca5a5", padding: "0.25rem 0.75rem", borderRadius: "6px", fontSize: "0.78rem", fontWeight: "800" }}>
                                            {profile.role}
                                        </span>
                                        {profile.userCode && (
                                            <span style={{ fontSize: "0.82rem", color: "#68696c", fontWeight: "700" }}>ID: {profile.userCode}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Edit Button - Only shown if logged-in user matches owner AND not Dept/Admin */}
                                {isOwner && !isDeptOrAdmin && (
                                    <Link to="/profile">
                                        <button style={{ background: "#d90429", color: "#ffffff", border: "none", padding: "0.6rem 1.2rem", borderRadius: "8px", fontWeight: "700", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                            <FaPenToSquare /> Edit Profile
                                        </button>
                                    </Link>
                                )}
                            </div>

                            {profile.about && <p className="portfolio-bio" style={{ color: "#444444", fontSize: "0.95rem", lineHeight: "1.6", marginTop: "1rem" }}>{profile.about}</p>}

                            {/* External Developer Badges */}
                            <div className="portfolio-links" style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
                                {profile.githubUrl && (
                                    <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="portfolio-link-btn" style={{ background: "#24292e", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.82rem", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                        <FaGithub /> GitHub
                                    </a>
                                )}
                                {profile.linkedinUrl && (
                                    <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="portfolio-link-btn" style={{ background: "#0a66c2", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.82rem", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                        <FaLinkedin /> LinkedIn
                                    </a>
                                )}
                                {profile.leetcodeUrl && (
                                    <a href={profile.leetcodeUrl} target="_blank" rel="noreferrer" className="portfolio-link-btn" style={{ background: "#ffa116", color: "#111", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.82rem", fontWeight: "800", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                        <FaCode /> LeetCode
                                    </a>
                                )}
                                {profile.hackerrankUrl && (
                                    <a href={profile.hackerrankUrl} target="_blank" rel="noreferrer" className="portfolio-link-btn" style={{ background: "#2ec866", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.82rem", fontWeight: "800", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                        <FaLaptopCode /> HackerRank
                                    </a>
                                )}
                                {profile.portfolioUrl && (
                                    <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="portfolio-link-btn" style={{ background: "#6366f1", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.82rem", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                        <FaGlobe /> Website
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* GitHub README Markdown Section */}
                {profile.aboutMarkdown && (
                    <div className="portfolio-card" style={{ background: "#ffffff", borderRadius: "16px", border: "1.5px solid #e3e3e3", padding: "1.8rem", boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: "1.5rem" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#111111", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <FaBookOpen style={{ color: "#d90429" }} /> Profile README.md
                        </div>
                        <div style={{ background: "#fafafa", borderRadius: "10px", padding: "1.2rem", border: "1.5px solid #e3e3e3", fontFamily: "monospace, monospace", fontSize: "0.92rem", lineHeight: "1.6", color: "#141414", whiteSpace: "pre-wrap" }}>
                            {profile.aboutMarkdown}
                        </div>
                    </div>
                )}

                {/* Role-Level Verification Badges Section */}
                <div className="portfolio-card" style={{ background: "#ffffff", borderRadius: "16px", border: "1.5px solid #e3e3e3", padding: "1.8rem", boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: "1.5rem" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#111111", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaAward style={{ color: "#d90429" }} /> Verified Contribution & Role Badges
                    </div>
                    <BadgeShowcase badges={profile.badges} />
                </div>

                {/* Skills Showcase */}
                {skillsList.length > 0 && (
                    <div className="portfolio-card" style={{ background: "#ffffff", borderRadius: "16px", border: "1.5px solid #e3e3e3", padding: "1.8rem", boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: "1.5rem" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#111111", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <FaBolt style={{ color: "#d90429" }} /> Skills & Expertise
                        </div>
                        <div className="skills-flex" style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                            {skillsList.map((skill, index) => (
                                <span key={index} style={{ background: "#fee2e2", color: "#d90429", border: "1px solid #fca5a5", padding: "0.35rem 0.85rem", borderRadius: "8px", fontWeight: "800", fontSize: "0.85rem" }}>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Projects Showcase */}
                <div className="portfolio-card" style={{ background: "#ffffff", borderRadius: "16px", border: "1.5px solid #e3e3e3", padding: "1.8rem", boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: "1.5rem" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#111111", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaRocket style={{ color: "#d90429" }} /> Showcase Projects
                    </div>
                    {(!profile.projects || profile.projects.length === 0) ? (
                        <p style={{ color: "#68696c" }}>No published projects found.</p>
                    ) : (
                        <div className="projects-list" style={{ display: "grid", gap: "1rem" }}>
                            {profile.projects.map((proj) => (
                                <div key={proj.id} style={{ background: "#fafafa", borderRadius: "12px", border: "1.5px solid #e3e3e3", padding: "1.2rem" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                                        <h3 style={{ margin: 0, fontSize: "1.05rem", color: "#111111", fontWeight: "800" }}>{proj.title}</h3>
                                        <span style={{ background: "#fee2e2", color: "#d90429", padding: "0.2rem 0.6rem", borderRadius: "4px", fontSize: "0.75rem", fontWeight: "800" }}>{proj.category}</span>
                                    </div>
                                    <p style={{ color: "#444444", fontSize: "0.9rem", margin: "0.4rem 0" }}>{proj.description}</p>
                                    {proj.requiredSkills && (
                                        <div style={{ fontSize: "0.82rem", color: "#68696c", marginTop: "0.4rem" }}>
                                            <strong>Required Skills:</strong> {proj.requiredSkills}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <PublicFooter />
        </div>
    );
}
