import { useState, useEffect } from "react";
import { FaMagnifyingGlass, FaUserTie, FaBuildingColumns, FaEnvelope, FaBookOpen, FaArrowRight, FaComments } from "react-icons/fa6";
import PublicHeader from "../../components/public/PublicHeader";
import PublicFooter from "../../components/public/PublicFooter";
import AuthGateModal from "../../components/public/AuthGateModal";
import apiClient from "../../api/apiClient";
import "./PublicPages.css";

export default function PublicMentors() {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("ALL");
    const [authModal, setAuthModal] = useState({ open: false, action: "" });

    const DEFAULT_FACULTY_MENTORS = [
        {
            id: 101,
            facultyId: "FAC-CSE-001",
            name: "Dr. K. V. N. Rajesh",
            designation: "ASSOCIATE PROFESSOR",
            departmentName: "Computer Science & Engineering (CSE)",
            departmentId: "CSE",
            researchInterests: "Artificial Intelligence, Deep Learning, Medical Image Processing, IoT"
        },
        {
            id: 102,
            facultyId: "FAC-ECE-002",
            name: "Dr. S. Arulmurugan",
            designation: "PROFESSOR & HOD",
            departmentName: "Electronics & Communication (ECE)",
            departmentId: "ECE",
            researchInterests: "VLSI Design, Signal Processing, Embedded Systems, Robotics"
        },
        {
            id: 103,
            facultyId: "FAC-DS-003",
            name: "Dr. P. Ramesh Kumar",
            designation: "PROFESSOR",
            departmentName: "Data Science & AI (CSE-AI)",
            departmentId: "CSE-AI",
            researchInterests: "Big Data Analytics, Natural Language Processing, Cloud Computing"
        }
    ];

    useEffect(() => {
        setLoading(true);
        apiClient.get("/api/admin/faculty")
            .then((res) => setMentors(Array.isArray(res.data) && res.data.length > 0 ? res.data : DEFAULT_FACULTY_MENTORS))
            .catch(() => apiClient.get("/api/faculty")
                .then((res) => setMentors(Array.isArray(res.data) && res.data.length > 0 ? res.data : DEFAULT_FACULTY_MENTORS))
                .catch(() => setMentors(DEFAULT_FACULTY_MENTORS))
            )
            .finally(() => setLoading(false));
    }, []);

    const departments = ["ALL", "CSE", "ECE", "EEE", "MECH", "CIVIL", "DATA SCIENCE"];

    const displayMentors = mentors.length > 0 ? mentors : DEFAULT_FACULTY_MENTORS;

    const filteredMentors = displayMentors.filter((m) => {
        const matchesSearch = (m.name || "").toLowerCase().includes(search.toLowerCase()) ||
            (m.researchInterests || "").toLowerCase().includes(search.toLowerCase()) ||
            (m.designation || "").toLowerCase().includes(search.toLowerCase());

        const matchesDept = selectedDept === "ALL" ||
            (m.departmentId || m.departmentName || "").toUpperCase().includes(selectedDept);

        return matchesSearch && matchesDept;
    });

    const triggerAuth = (action) => {
        setAuthModal({ open: true, action });
    };

    return (
        <div className="public-page-wrapper">
            <PublicHeader />

            <section className="public-hero-section">
                <h1>Faculty & Industry <span>Mentors Directory</span></h1>
                <p>
                    Connect with experienced faculty mentors, research supervisors, and industry experts for project guidance and research sponsorship.
                </p>
            </section>

            <div className="public-controls-section">
                <div className="public-controls-row">
                    <div className="public-search-container">
                        <FaMagnifyingGlass />
                        <input
                            type="text"
                            placeholder="Search mentor by name, designation, research interests..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="public-tabs-container">
                        {departments.map((d) => (
                            <button
                                key={d}
                                className={`public-tab-btn ${selectedDept === d ? "active" : ""}`}
                                onClick={() => setSelectedDept(d)}
                            >
                                {d}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="public-cards-grid">
                {loading ? (
                    <div className="public-empty-box">
                        <h3>Loading mentors directory...</h3>
                    </div>
                ) : filteredMentors.length === 0 ? (
                    <div className="public-empty-box">
                        <h3>No mentors found</h3>
                        <p>Try searching for other research domains or reset your department filter.</p>
                    </div>
                ) : (
                    filteredMentors.map((m) => (
                        <div key={m.id || m.facultyId} className="public-theme-card">
                            <div>
                                <span className="public-card-tag tag-blue">
                                    <FaUserTie /> {m.designation || "FACULTY MENTOR"}
                                </span>

                                <h3 className="public-card-heading">{m.name}</h3>
                                <p className="public-card-body" style={{ color: "#68696c" }}>
                                    <FaBuildingColumns /> Department: {m.departmentName || m.departmentId || "MITS Faculty"}
                                </p>

                                {m.researchInterests && (
                                    <div style={{ marginBottom: "0.8rem", fontSize: "0.85rem", color: "#334155" }}>
                                        <FaBookOpen style={{ color: "#d90429", marginRight: "0.35rem" }} />
                                        <strong>Interests:</strong> {m.researchInterests}
                                    </div>
                                )}
                            </div>

                            <div>
                                <div className="public-card-footer-meta">
                                    <span><FaEnvelope /> Contact: Available after Login</span>
                                </div>

                                <button
                                    className="public-red-action-btn"
                                    onClick={() => triggerAuth(`request project mentorship from "${m.name}"`)}
                                >
                                    <FaComments /> Request Mentorship <FaArrowRight />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <PublicFooter />

            <AuthGateModal
                isOpen={authModal.open}
                onClose={() => setAuthModal({ open: false, action: "" })}
                actionName={authModal.action}
            />
        </div>
    );
}
