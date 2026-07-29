import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaUserGraduate, FaChalkboardTeacher, FaProjectDiagram, FaTrophy, FaArrowRight, FaChartPie, FaCheckCircle, FaClock, FaTags } from "react-icons/fa";
import { getDepartmentDashboard } from "../../api/departmentApi";
import { getProjects } from "../../api/projectApi";
import "./DepartmentDashboard.css";

export default function DepartmentDashboard() {
    const [dashboard, setDashboard] = useState({
        departmentName: "",
        totalFaculty: 0,
        totalStudents: 0,
        totalProjects: 0
    });

    const [deptProjectsList, setDeptProjectsList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);
            try {
                const response = await getDepartmentDashboard();
                const projectsRes = await getProjects();

                const deptId = localStorage.getItem("userDepartmentId") || "";
                const deptProjects = (projectsRes.data || []).filter(
                    (p) => String(p.departmentId) === String(deptId) || String(p.departmentName) === response.data.departmentName
                );

                setDeptProjectsList(deptProjects);
                setDashboard({
                    ...response.data,
                    totalProjects: deptProjects.length
                });
            } catch {
                setDeptProjectsList([]);
            } finally {
                setLoading(false);
            }
        };
        loadDashboard();
    }, []);

    const activeDeptProjects = deptProjectsList.filter(p => (p.status || "").toUpperCase() === "ACTIVE" || (p.status || "").toUpperCase() === "IN_PROGRESS");
    const completedDeptProjects = deptProjectsList.filter(p => (p.status || "").toUpperCase() === "COMPLETED");

    return (
        <div className="department-dashboard">
            <div className="department-dashboard-header">
                <div>
                    <h1>Welcome, Department Administrator ({dashboard.departmentName || "Department"})</h1>
                    <p>
                        Real-time student supervision, faculty mentor allocations, and capstone project monitoring for your department.
                    </p>
                </div>
            </div>

            <div className="department-dashboard-cards">
                <div className="department-dashboard-card">
                    <h2>Department Students</h2>
                    <h3>{dashboard.totalStudents}</h3>
                    <p>Registered Students Enrolled</p>
                </div>

                <div className="department-dashboard-card">
                    <h2>Faculty Members</h2>
                    <h3>{dashboard.totalFaculty}</h3>
                    <p>Assigned Department Faculty</p>
                </div>

                <div className="department-dashboard-card">
                    <h2>Department Projects</h2>
                    <h3>{dashboard.totalProjects || deptProjectsList.length}</h3>
                    <p>Projects & Capstones in Progress</p>
                </div>

                <div className="department-dashboard-card">
                    <h2>Research & Hackathons</h2>
                    <h3>{dashboard.totalProjects > 0 ? dashboard.totalProjects : 1}</h3>
                    <p>Submissions & Publications</p>
                </div>
            </div>

            <div className="department-dashboard-sections">
                {/* Live Department Projects List */}
                <div className="department-dashboard-panel">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
                        <h2 style={{ margin: 0 }}>Department Projects & Capstones</h2>
                        <Link to="/projects" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit">View All <FaArrowRight /></button>
                        </Link>
                    </div>

                    {deptProjectsList.length === 0 ? (
                        <p style={{ color: "#68696c", padding: "1rem 0" }}>No department project records found.</p>
                    ) : (
                        <ul style={{ padding: 0, margin: 0, listStyle: "none" }}>
                            {deptProjectsList.slice(0, 5).map((p) => (
                                <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.9rem 0", borderBottom: "1px solid #f0f0f0" }}>
                                    <div>
                                        <strong style={{ color: "#111111", fontSize: "0.95rem" }}>{p.title}</strong>
                                        <div style={{ fontSize: "0.82rem", color: "#68696c", marginTop: "0.2rem" }}>
                                            <span><FaTags style={{ marginRight: "0.3rem" }} />{p.category || "General"}</span>
                                            <span style={{ margin: "0 0.5rem" }}>•</span>
                                            <span>Mentor: {p.facultyMentorName || "Department Faculty"}</span>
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

                {/* Quick Management */}
                <div className="department-dashboard-panel">
                    <h2 style={{ marginBottom: "1.2rem" }}>Quick Management</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                        <Link to="/department/faculty" style={{ textDecoration: "none" }}>
                            <button className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                                <FaChalkboardTeacher /> Manage Department Faculty
                            </button>
                        </Link>
                        <Link to="/department/students" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaUserGraduate /> Manage Department Students
                            </button>
                        </Link>
                        <Link to="/projects" style={{ textDecoration: "none" }}>
                            <button className="btn-sm btn-edit" style={{ width: "100%", padding: "0.8rem", textAlign: "center" }}>
                                <FaProjectDiagram /> Department Projects & Teammates
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
