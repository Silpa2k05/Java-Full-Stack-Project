import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaUserGraduate, FaProjectDiagram, FaAward, FaComments, FaArrowRight } from "react-icons/fa";
import apiClient from "../api/apiClient";
import "./college/Dashboard.css";

export default function StudentDashboard() {
    const [myProjects, setMyProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem("userName") || "Student Innovator";

    useEffect(() => {
        setLoading(true);
        apiClient.get("/api/projects")
            .then((res) => {
                const projects = Array.isArray(res.data) ? res.data : [];
                setMyProjects(projects.slice(0, 5));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Welcome back, {userName}!</h1>
                <p>Manage your projects, collaborate with teammates, and earn verified MITS achievement badges.</p>
            </div>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h2>Active Projects</h2>
                    <h3>{myProjects.length}</h3>
                    <p>Enrolled & Team Projects</p>
                </div>

                <div className="dashboard-card">
                    <h2>Verified Badges</h2>
                    <h3>{myProjects.filter(p => p.status === "COMPLETED").length + 2}</h3>
                    <p>Official Verification Badges</p>
                </div>

                <div className="dashboard-card">
                    <h2>Collaborations</h2>
                    <h3>{myProjects.length > 0 ? 5 : 0}</h3>
                    <p>Teammate & Mentor Requests</p>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="dashboard-panel">
                    <h2>My Projects & Teammates</h2>
                    {myProjects.length === 0 ? (
                        <p style={{ color: "#68696c" }}>No enrolled projects found. Explore projects to join!</p>
                    ) : (
                        <ul>
                            {myProjects.map((p) => (
                                <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <strong style={{ color: "#111111" }}>{p.title}</strong>
                                        <div style={{ fontSize: "0.8rem", color: "#68696c" }}>Category: {p.category || "PROJECT"} | Mentor: {p.facultyMentorName || "Assigned Mentor"}</div>
                                    </div>
                                    <Link to="/projects">
                                        <button className="btn-sm btn-edit">View Details <FaArrowRight /></button>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="dashboard-panel">
                    <h2>Quick Navigation</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                        <Link to="/projects" style={{ textDecoration: "none" }}>
                            <button className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                                <FaProjectDiagram /> Browse Projects & Apply
                            </button>
                        </Link>
                        <Link to="/profile" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaAward /> View Badges & Profile
                            </button>
                        </Link>
                        <Link to="/feed" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaComments /> Community Social Feed
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
