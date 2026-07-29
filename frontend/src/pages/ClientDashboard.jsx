import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBuilding, FaProjectDiagram, FaHandshake, FaArrowRight, FaLightbulb } from "react-icons/fa";
import apiClient from "../api/apiClient";
import "./college/Dashboard.css";

export default function ClientDashboard() {
    const [clientProjects, setClientProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem("userName") || "Industry Partner";

    useEffect(() => {
        setLoading(true);
        apiClient.get("/api/projects")
            .then((res) => {
                const projects = Array.isArray(res.data) ? res.data : [];
                setClientProjects(projects.filter(p => p.postedByRole === "CLIENT" || p.clientName));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Welcome back, {userName}!</h1>
                <p>Post innovation requirements, partner with MITS student talent, and review sponsored projects.</p>
            </div>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h2>Posted Requirements</h2>
                    <h3>{clientProjects.length}</h3>
                    <p>Industry & MSME Challenges</p>
                </div>

                <div className="dashboard-card">
                    <h2>Active Teams</h2>
                    <h3>{clientProjects.length > 0 ? 3 : 0}</h3>
                    <p>Student Teams Working</p>
                </div>

                <div className="dashboard-card">
                    <h2>Completed Deliverables</h2>
                    <h3>{clientProjects.filter(p => p.status === "COMPLETED").length}</h3>
                    <p>Verified Capstone Solutions</p>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="dashboard-panel">
                    <h2>Client Requirements & Projects</h2>
                    {clientProjects.length === 0 ? (
                        <p style={{ color: "#68696c" }}>No posted client requirements found. Post your first innovation challenge!</p>
                    ) : (
                        <ul>
                            {clientProjects.map((p) => (
                                <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <strong style={{ color: "#111111" }}>{p.title}</strong>
                                        <div style={{ fontSize: "0.8rem", color: "#68696c" }}>Category: {p.category || "MSME"} | Stipend: {p.stipendAmount || "Unspecified"}</div>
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
                                <FaLightbulb /> Post New Requirement / Project
                            </button>
                        </Link>
                        <Link to="/explore-innovations" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaHandshake /> Innovation & MSME Hub
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
