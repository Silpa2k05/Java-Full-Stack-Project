import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaProjectDiagram, FaBuilding, FaUserGraduate, FaChalkboardTeacher, FaArrowRight, FaChartPie, FaCheckCircle, FaClock, FaTags } from "react-icons/fa";
import { getDashboardStats } from "../../api/collegeApi";
import { getProjects } from "../../api/projectApi";
import "./Dashboard.css";

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalFaculty: 0,
        totalDepartments: 0,
        totalClients: 0,
        totalProjects: 0
    });

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStatsAndProjects = async () => {
            setLoading(true);
            try {
                const [statsRes, projectsRes] = await Promise.all([
                    getDashboardStats(),
                    getProjects()
                ]);
                setStats(statsRes.data);
                setProjects(Array.isArray(projectsRes.data) ? projectsRes.data : []);
            } catch {
                setProjects([]);
            } finally {
                setLoading(false);
            }
        };

        loadStatsAndProjects();
    }, []);

    // Compute Project Status Breakdown Statistics
    const activeProjects = projects.filter(p => (p.status || "").toUpperCase() === "ACTIVE" || (p.status || "").toUpperCase() === "IN_PROGRESS");
    const completedProjects = projects.filter(p => (p.status || "").toUpperCase() === "COMPLETED");
    const clientProjects = projects.filter(p => p.postedByRole === "CLIENT" || p.clientName);
    const draftProjects = projects.filter(p => (p.status || "").toUpperCase() === "DRAFT" || !p.status);

    const recentProjectsList = projects.slice(0, 5);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Welcome, College Administrator</h1>
                    <p>
                        Real-time analytics and management for MITS students, faculty mentors, department capstones, and client industry partnerships.
                    </p>
                </div>
            </div>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h2>Total Students</h2>
                    <h3>{stats.totalStudents}</h3>
                    <p>Enrolled Student Innovators</p>
                </div>

                <div className="dashboard-card">
                    <h2>Faculty Mentors</h2>
                    <h3>{stats.totalFaculty}</h3>
                    <p>Department Mentors & Supervisors</p>
                </div>

                <div className="dashboard-card">
                    <h2>Total Projects</h2>
                    <h3>{stats.totalProjects || projects.length}</h3>
                    <p>Capstone & MSME Projects</p>
                </div>

                <div className="dashboard-card">
                    <h2>Client Partners</h2>
                    <h3>{stats.totalClients}</h3>
                    <p>Industry & MSME Partners</p>
                </div>
            </div>

            <div className="dashboard-sections">
                {/* Real Live Recent Projects List */}
                <div className="dashboard-panel">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
                        <h2 style={{ margin: 0 }}>Recent Projects & Capstones</h2>
                        <Link to="/projects" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit">View All <FaArrowRight /></button>
                        </Link>
                    </div>

                    {recentProjectsList.length === 0 ? (
                        <p style={{ color: "#68696c", padding: "1rem 0" }}>No recent project records found.</p>
                    ) : (
                        <ul style={{ padding: 0, margin: 0, listStyle: "none" }}>
                            {recentProjectsList.map((p) => (
                                <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.9rem 0", borderBottom: "1px solid #f0f0f0" }}>
                                    <div>
                                        <strong style={{ color: "#111111", fontSize: "0.95rem" }}>{p.title}</strong>
                                        <div style={{ fontSize: "0.82rem", color: "#68696c", marginTop: "0.2rem" }}>
                                            <span><FaTags style={{ marginRight: "0.3rem" }} />{p.category || "General"}</span>
                                            <span style={{ margin: "0 0.5rem" }}>•</span>
                                            <span>Posted by: {p.createdBy || p.postedByRole || "MITS"}</span>
                                        </div>
                                    </div>
                                    <span className={`status-pill ${p.status === "COMPLETED" ? "status-active" : "status-pending"}`}>
                                        {p.status || "ACTIVE"}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Live Project Status Breakdown Statistics */}
                <div className="dashboard-panel">
                    <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaChartPie style={{ color: "#d90429" }} /> Project Status Statistics
                    </h2>

                    <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem", marginTop: "1rem" }}>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", fontWeight: "700", marginBottom: "0.4rem" }}>
                                <span style={{ color: "#15803d", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                    <FaCheckCircle /> Completed Projects
                                </span>
                                <span>{completedProjects.length}</span>
                            </div>
                            <div style={{ background: "#e2e8f0", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                                <div style={{ background: "#16a34a", height: "100%", width: `${projects.length > 0 ? (completedProjects.length / projects.length) * 100 : 0}%`, transition: "width 0.4s ease" }} />
                            </div>
                        </div>

                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", fontWeight: "700", marginBottom: "0.4rem" }}>
                                <span style={{ color: "#2563eb", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                    <FaClock /> Active & In-Progress
                                </span>
                                <span>{activeProjects.length}</span>
                            </div>
                            <div style={{ background: "#e2e8f0", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                                <div style={{ background: "#2563eb", height: "100%", width: `${projects.length > 0 ? (activeProjects.length / projects.length) * 100 : 0}%`, transition: "width 0.4s ease" }} />
                            </div>
                        </div>

                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", fontWeight: "700", marginBottom: "0.4rem" }}>
                                <span style={{ color: "#d90429", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                    <FaBuilding /> Client Sponsored
                                </span>
                                <span>{clientProjects.length}</span>
                            </div>
                            <div style={{ background: "#e2e8f0", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                                <div style={{ background: "#d90429", height: "100%", width: `${projects.length > 0 ? (clientProjects.length / projects.length) * 100 : 0}%`, transition: "width 0.4s ease" }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}