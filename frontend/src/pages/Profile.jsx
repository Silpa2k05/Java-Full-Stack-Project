import { useEffect, useState } from "react";
import { getDepartments } from "../api/adminApi";
import { getMyProfile, updateMyProfile } from "../api/userApi";
import apiClient from "../api/apiClient";
import { FaCrown, FaBriefcase, FaShieldHalved, FaStar, FaAward, FaXmark, FaCheck } from "react-icons/fa6";
import "./Profile.css";

export default function Profile() {
    const [profile, setProfile] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [error, setError] = useState("");
    const role = localStorage.getItem("userRole") || "";
    const normalizedRole = role.toLowerCase().replace(/^role_/, "");

    const [userBadges, setUserBadges] = useState([]);
    const [selectedBadge, setSelectedBadge] = useState(null);

    const userDomainId = localStorage.getItem("userDomainId") || localStorage.getItem("userLoginId") || localStorage.getItem("username") || "";

    useEffect(() => {
        if (!role) return;

        getMyProfile(role)
            .then((response) => {
                const profileData = response.data;
                setProfile(profileData);
                setForm((prev) => ({
                    ...prev,
                    ...profileData,
                    departmentId: profileData.departmentId
                        ? String(profileData.departmentId)
                        : prev.departmentId || ""
                }));

                const targetId = userDomainId || profileData.studentId || profileData.facultyId || profileData.clientId || profileData.departmentId || String(profileData.id);
                if (targetId) {
                    apiClient.get(`/api/badges/user-str/${encodeURIComponent(targetId)}`)
                        .then((res) => setUserBadges(res.data || []))
                        .catch(() => setUserBadges([]));
                }
            })
            .catch((err) => {
                setError(err?.response?.data || "Unable to load profile.");
            });
    }, [role, userDomainId]);

    useEffect(() => {
        if (!role || !(normalizedRole.includes("faculty") || normalizedRole.includes("student"))) {
            setDepartments([]);
            return;
        }

        getDepartments()
            .then((response) => {
                setDepartments(response?.data || []);
            })
            .catch(() => {
                setDepartments([]);
            });
    }, [normalizedRole, role]);

    useEffect(() => {
        if (!profile || !departments.length) return;

        const currentDepartmentId = profile.departmentId
            ? String(profile.departmentId)
            : departments.find((department) =>
                (department.departmentName || "").toLowerCase() === (profile.departmentName || profile.department || "").toLowerCase()
            )?.departmentId || departments.find((department) =>
                (department.departmentName || "").toLowerCase() === (profile.departmentName || profile.department || "").toLowerCase()
            )?.id;

        if (currentDepartmentId && (!form.departmentId || form.departmentId !== String(currentDepartmentId))) {
            setForm((prev) => ({ ...prev, departmentId: String(currentDepartmentId) }));
        }
    }, [profile, departments]);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        const payload = {
            name: form.name,
            email: form.email,
            mobileNumber: form.mobileNumber,
        };

        if (normalizedRole.includes("student")) {
            payload.about = form.about;
            payload.passingYear = form.passingYear;
        }

        if (normalizedRole.includes("faculty") || normalizedRole.includes("student")) {
            if (!form.departmentId) {
                setError("Please select a department.");
                return;
            }
            payload.departmentId = form.departmentId;
        }

        if (normalizedRole.includes("client")) {
            payload.about = form.about;
        }

        try {
            const response = await updateMyProfile(role, payload);
            setProfile(response.data);
            setForm((prev) => ({
                ...prev,
                ...response.data,
                departmentId: response.data.departmentId ? String(response.data.departmentId) : prev.departmentId || ""
            }));
            setEditing(false);
            setError("");
            alert("Profile updated successfully.");
        } catch (err) {
            setError(err?.response?.data || "Profile update failed.");
        }
    };

    if (!profile) {
        return <div className="profile-page">Loading profile...</div>;
    }

    const profileId = profile.studentId || profile.facultyId || profile.clientId || profile.departmentId || profile.id;
    const roleLabel = normalizedRole.replace(/^role_/, "") || "Member";

    return (
        <div className="profile-page">
            <div className="profile-card">
                <div className="profile-header">
                    <div>
                        <h1>My Profile</h1>
                        <p className="profile-subtitle">{roleLabel.toUpperCase()}</p>
                    </div>
                    <button onClick={() => setEditing((prev) => !prev)}>
                        {editing ? "Cancel" : "Edit Profile"}
                    </button>
                </div>

                {error && <div className="profile-error">{error}</div>}

                <div className="profile-grid">
                    <div>
                        <label>ID</label>
                        <p>{profileId}</p>
                    </div>
                    <div>
                        <label>Status</label>
                        <p>{profile.status || "Active"}</p>
                    </div>
                    <div>
                        <label>Name</label>
                        {editing ? (
                            <input value={form.name || ""} onChange={(e) => handleChange("name", e.target.value)} />
                        ) : (
                            <p>{profile.name}</p>
                        )}
                    </div>
                    <div>
                        <label>Email</label>
                        {editing ? (
                            <input value={form.email || ""} onChange={(e) => handleChange("email", e.target.value)} />
                        ) : (
                            <p>{profile.email}</p>
                        )}
                    </div>
                    <div>
                        <label>Mobile</label>
                        {editing ? (
                            <input value={form.mobileNumber || ""} onChange={(e) => handleChange("mobileNumber", e.target.value)} />
                        ) : (
                            <p>{profile.mobileNumber}</p>
                        )}
                    </div>

                    {profile.departmentName && (
                        <div>
                            <label>Department</label>
                            {editing ? (
                                <select value={form.departmentId || ""} onChange={(e) => handleChange("departmentId", e.target.value)}>
                                    <option value="">Select department</option>
                                    {departments.map((department) => (
                                        <option key={department.id} value={department.departmentId || department.id}>
                                            {department.departmentName}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <p>{profile.departmentName}</p>
                            )}
                        </div>
                    )}
                    {profile.department && !profile.departmentName && (
                        <div>
                            <label>Department</label>
                            {editing ? (
                                <select value={form.departmentId || ""} onChange={(e) => handleChange("departmentId", e.target.value)}>
                                    <option value="">Select department</option>
                                    {departments.map((department) => (
                                        <option key={department.id} value={department.departmentId || department.id}>
                                            {department.departmentName}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <p>{profile.department}</p>
                            )}
                        </div>
                    )}

                    {profile.clientType && (
                        <div>
                            <label>Client Type</label>
                            <p>{profile.clientType}</p>
                        </div>
                    )}

                    {profile.createdAt && (
                        <div>
                            <label>Created</label>
                            <p>{new Date(profile.createdAt).toLocaleString()}</p>
                        </div>
                    )}
                    {profile.updatedAt && (
                        <div>
                            <label>Updated</label>
                            <p>{new Date(profile.updatedAt).toLocaleString()}</p>
                        </div>
                    )}

                    {normalizedRole.includes("student") && (
                        <>
                            <div>
                                <label>Passing Year</label>
                                {editing ? (
                                    <input value={form.passingYear || ""} onChange={(e) => handleChange("passingYear", e.target.value)} />
                                ) : (
                                    <p>{profile.passingYear}</p>
                                )}
                            </div>
                            <div className="full-width">
                                <label>About</label>
                                {editing ? (
                                    <textarea value={form.about || ""} onChange={(e) => handleChange("about", e.target.value)} />
                                ) : (
                                    <p>{profile.about || "-"}</p>
                                )}
                            </div>
                        </>
                    )}

                    {normalizedRole.includes("client") && (
                        <div className="full-width">
                            <label>About</label>
                            {editing ? (
                                <textarea value={form.about || ""} onChange={(e) => handleChange("about", e.target.value)} />
                            ) : (
                                <p>{profile.about || "-"}</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Verified Project Badges Showcase */}
                {(() => {
                    const collegeBadges = userBadges.filter(b => (b.badgeType || b.issuedByRole) === "COLLEGE" || (b.badgeType || b.issuedByRole) === "ADMIN");
                    const clientBadges = userBadges.filter(b => (b.badgeType || b.issuedByRole) === "CLIENT");
                    const deptBadges = userBadges.filter(b => (b.badgeType || b.issuedByRole) === "DEPARTMENT");
                    const facultyBadges = userBadges.filter(b => (b.badgeType || b.issuedByRole) === "FACULTY");

                    const totalScore = (collegeBadges.length * 5) + (clientBadges.length * 4) + (deptBadges.length * 3) + (facultyBadges.length * 2);

                    const renderBadgeGroup = (title, icon, colorBg, colorBorder, colorText, badgeList, rolePrefix) => (
                        <div style={{ marginBottom: "1.5rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.8rem" }}>
                                <span style={{ fontSize: "1.1rem" }}>{icon}</span>
                                <h3 style={{ margin: 0, fontSize: "1rem", color: "#1e293b" }}>{title} ({badgeList.length})</h3>
                            </div>

                            {badgeList.length === 0 ? (
                                <div style={{ fontSize: "0.82rem", color: "#94a3b8", fontStyle: "italic" }}>No {title.toLowerCase()} earned yet.</div>
                            ) : (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>
                                    {badgeList.map((b, idx) => {
                                        const seqNum = b.sequenceNumber || (idx + 1);
                                        const badgeLabel = `${rolePrefix} #${seqNum}`;
                                        return (
                                            <div
                                                key={b.id || idx}
                                                onClick={() => setSelectedBadge({ ...b, badgeLabel, rolePrefix })}
                                                title={`Project: ${b.projectTitle || "Project #" + (b.projectId || "")}\nApproved by: ${b.issuedBy} (${b.issuedByRole || rolePrefix})\nIssued: ${b.issuedAt ? new Date(b.issuedAt).toLocaleDateString() : "Recent"}`}
                                                style={{
                                                    background: colorBg,
                                                    border: `1px solid ${colorBorder}`,
                                                    color: colorText,
                                                    borderRadius: 10,
                                                    padding: "0.6rem 1rem",
                                                    fontWeight: 800,
                                                    fontSize: "0.85rem",
                                                    cursor: "pointer",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "0.5rem",
                                                    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                                                    transition: "transform 0.15s ease",
                                                    position: "relative"
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
                                                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                                            >
                                                <span>{icon}</span>
                                                <span>{badgeLabel}</span>
                                                <span style={{ opacity: 0.75, fontSize: "0.75rem", fontWeight: 600 }}>• {b.projectTitle ? (b.projectTitle.length > 16 ? b.projectTitle.slice(0, 16) + "..." : b.projectTitle) : "Verified"}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );

                    return (
                        <div style={{ marginTop: "2rem", padding: "1.8rem", background: "#ffffff", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
                                <div>
                                    <h2 style={{ margin: 0, color: "#0f172a", fontSize: "1.35rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <FaAward style={{ color: "#f59e0b" }} /> Verified Achievement Badges
                                    </h2>
                                    <p style={{ margin: "0.3rem 0 0 0", color: "#64748b", fontSize: "0.88rem" }}>
                                        Verified project completion badges issued by College Admin, Industry Clients, Academic Departments, and Faculty Mentors.
                                    </p>
                                </div>
                                <div style={{ background: "#fef3c7", padding: "0.6rem 1.2rem", borderRadius: 10, border: "1px solid #fcd34d", color: "#78350f", fontWeight: 800, fontSize: "0.95rem" }}>
                                    🏆 Total Reputation: {totalScore} pts
                                </div>
                            </div>

                            {/* Counter Cards */}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
                                <div style={{ background: "linear-gradient(135deg, #fffbe3 0%, #fef3c7 100%)", padding: "1.2rem", borderRadius: 12, border: "1px solid #fcd34d", display: "flex", alignItems: "center", gap: "1rem" }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: "#d97706", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
                                        <FaCrown />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#78350f" }}>{collegeBadges.length}</div>
                                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#92400e" }}>College Badges (5x)</div>
                                    </div>
                                </div>

                                <div style={{ background: "linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)", padding: "1.2rem", borderRadius: 12, border: "1px solid #c084fc", display: "flex", alignItems: "center", gap: "1rem" }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: "#7e22ce", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
                                        <FaBriefcase />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#581c87" }}>{clientBadges.length}</div>
                                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#6b21a8" }}>Client Badges (4x)</div>
                                    </div>
                                </div>

                                <div style={{ background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)", padding: "1.2rem", borderRadius: 12, border: "1px solid #6ee7b7", display: "flex", alignItems: "center", gap: "1rem" }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: "#059669", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
                                        <FaShieldHalved />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#065f46" }}>{deptBadges.length}</div>
                                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#047857" }}>Dept Badges (3x)</div>
                                    </div>
                                </div>

                                <div style={{ background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", padding: "1.2rem", borderRadius: 12, border: "1px solid #93c5fd", display: "flex", alignItems: "center", gap: "1rem" }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: "#2563eb", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
                                        <FaStar />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#1e40af" }}>{facultyBadges.length}</div>
                                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1d4ed8" }}>Faculty Badges (2x)</div>
                                    </div>
                                </div>
                            </div>

                            {/* Grouped Sections */}
                            {renderBadgeGroup("College Level Verification Badges", <FaCrown style={{ color: "#d97706" }} />, "#fefce8", "#fde047", "#78350f", collegeBadges, "College")}
                            {renderBadgeGroup("Client Industry Verification Badges", <FaBriefcase style={{ color: "#7e22ce" }} />, "#faf5ff", "#e9d5ff", "#581c87", clientBadges, "Client")}
                            {renderBadgeGroup("Department Verification Badges", <FaShieldHalved style={{ color: "#059669" }} />, "#f0fdf4", "#bbf7d0", "#065f46", deptBadges, "Dept")}
                            {renderBadgeGroup("Faculty Mentored Verification Badges", <FaStar style={{ color: "#2563eb" }} />, "#eff6ff", "#bfdbfe", "#1e40af", facultyBadges, "Faculty")}
                        </div>
                    );
                })()}

                {/* Badge Details Modal */}
                {selectedBadge && (
                    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                        <div style={{ background: "#ffffff", borderRadius: 16, width: "100%", maxWidth: 480, padding: "1.8rem", position: "relative", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
                            <button style={{ position: "absolute", top: "1rem", right: "1rem", border: "none", background: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }} onClick={() => setSelectedBadge(null)}>
                                <FaXmark />
                            </button>

                            <div style={{ textAlign: "center", marginBottom: "1.2rem" }}>
                                <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#fef3c7", color: "#d97706", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", marginBottom: "0.8rem" }}>
                                    <FaAward />
                                </div>
                                <h3 style={{ margin: 0, color: "#0f172a", fontSize: "1.25rem" }}>{selectedBadge.badgeLabel} Verified</h3>
                                <span style={{ fontSize: "0.8rem", color: "#166534", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "0.2rem 0.6rem", borderRadius: 6, fontWeight: 700, marginTop: "0.3rem", display: "inline-block" }}>
                                    Official Verification Badge
                                </span>
                            </div>

                            <div style={{ background: "#f8fafc", borderRadius: 12, padding: "1.2rem", border: "1px solid #e2e8f0", marginBottom: "1.2rem" }}>
                                <div style={{ marginBottom: "0.8rem" }}>
                                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Project Title</label>
                                    <p style={{ margin: "0.2rem 0 0 0", fontWeight: 800, color: "#0f172a", fontSize: "1.05rem" }}>{selectedBadge.projectTitle || "Verified Project"}</p>
                                </div>
                                {selectedBadge.projectId && (
                                    <div style={{ marginBottom: "0.8rem" }}>
                                        <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Project ID</label>
                                        <p style={{ margin: "0.2rem 0 0 0", fontWeight: 700, color: "#334155" }}>#{selectedBadge.projectId}</p>
                                    </div>
                                )}
                                <div style={{ marginBottom: "0.8rem" }}>
                                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Approved By</label>
                                    <p style={{ margin: "0.2rem 0 0 0", fontWeight: 700, color: "#0f172a" }}>{selectedBadge.issuedBy} ({selectedBadge.issuedByRole || selectedBadge.rolePrefix})</p>
                                </div>
                                <div style={{ marginBottom: "0.8rem" }}>
                                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Reputation Weight</label>
                                    <p style={{ margin: "0.2rem 0 0 0", fontWeight: 800, color: "#d97706" }}>+{selectedBadge.weight || 1} Points</p>
                                </div>
                                <div>
                                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Verification Status</label>
                                    <p style={{ margin: "0.2rem 0 0 0", fontWeight: 700, color: "#059669", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                        <FaCheck /> {selectedBadge.verificationProof || "Verified Completion Proof"}
                                    </p>
                                </div>
                            </div>

                            <button type="button" style={{ width: "100%", height: 42, background: "#0f172a", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }} onClick={() => setSelectedBadge(null)}>
                                Close Details
                            </button>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: "2rem", padding: "1.5rem", background: "#f8fafc", borderRadius: 12, border: "1px solid #cbd5e1" }}>
                    <h3 style={{ margin: "0 0 0.5rem 0", color: "#0f172a" }}>🔗 Shareable Resume & Portfolio Link</h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", margin: "0 0 1rem 0" }}>
                        Anyone with this link can view your verified completion badges, skills, and projects without logging in.
                    </p>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                        <input
                            readOnly
                            value={`${window.location.origin}/p/${normalizedRole.toUpperCase()}/${profile?.id || 1}`}
                            style={{ flex: 1, padding: "0.5rem", borderRadius: 6, border: "1px solid #cbd5e1" }}
                        />
                        <button
                            type="button"
                            style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 6, padding: "0.5rem 1rem", fontWeight: 700, cursor: "pointer" }}
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/p/${normalizedRole.toUpperCase()}/${profile?.id || 1}`);
                                alert("Public portfolio link copied to clipboard!");
                            }}
                        >
                            Copy Link
                        </button>
                    </div>
                </div>

                {editing && (
                    <div className="profile-actions">
                        <button onClick={handleSubmit}>Save Changes</button>
                    </div>
                )}
            </div>
        </div>
    );
}