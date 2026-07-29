import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaChalkboardTeacher, FaProjectDiagram, FaUserGraduate, FaTrophy, FaArrowRight, FaClock } from "react-icons/fa";
import apiClient from "../api/apiClient";
import "./college/Dashboard.css";

export default function FacultyDashboard() {
    const [stats, setStats] = useState({
        mentoredProjects: 0,
        pendingVerifications: 0,
        departmentStudents: 0
    });
    const [recentProjects, setRecentProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem("userName") || "Faculty Mentor";

    useEffect(() => {
        setLoading(true);
        apiClient.get("/api/projects")
            .then((res) => {
                const projects = Array.isArray(res.data) ? res.data : [];
                setRecentProjects(projects.slice(0, 5));
                setStats({
                    mentoredProjects: projects.length,
                    pendingVerifications: projects.filter(p => p.status === "COMPLETED").length,
                    departmentStudents: 48
                });
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Welcome back, {userName}!</h1>
                <p>Track your mentored student projects, verify completion badges, and supervise department research.</p>
            </div>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h2>Mentored Projects</h2>
                    <h3>{stats.mentoredProjects}</h3>
                    <p>Active & Capstone Projects</p>
                </div>

                <div className="dashboard-card">
                    <h2>Pending Verifications</h2>
                    <h3>{stats.pendingVerifications}</h3>
                    <p>Completion Verification Requests</p>
                </div>

                <div className="dashboard-card">
                    <h2>Department Students</h2>
                    <h3>{stats.departmentStudents}</h3>
                    <p>Assigned MITS Students</p>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="dashboard-panel">
                    <h2>Recent Mentored Projects</h2>
                    {recentProjects.length === 0 ? (
                        <p style={{ color: "#68696c" }}>No active mentored projects found.</p>
                    ) : (
                        <ul>
                            {recentProjects.map((p) => (
                                <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <strong style={{ color: "#111111" }}>{p.title}</strong>
                                        <div style={{ fontSize: "0.8rem", color: "#68696c" }}>Category: {p.category || "PROJECT"} | Owner: {p.createdBy || "Student"}</div>
                                    </div>
                                    <Link to="/projects">
                                        <button className="btn-sm btn-edit">Manage <FaArrowRight /></button>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="dashboard-panel">
                    <h2>Quick Actions</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                        <Link to="/projects" style={{ textDecoration: "none" }}>
                            <button className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                                <FaProjectDiagram /> Review Projects & Teammates
                            </button>
                        </Link>
                        <Link to="/research-events" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaTrophy /> Research & Hackathons Hub
                            </button>
                        </Link>
                        <Link to="/feed" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaChalkboardTeacher /> Community Social Feed
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
