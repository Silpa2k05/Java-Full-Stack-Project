import { useEffect, useMemo, useState } from "react";
import {
    getProjects,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
    getWorkRequests,
    createWorkRequest,
    updateWorkRequest,
    deleteWorkRequest,
    searchWorkRequests,
    tagContributor,
    verifyTag,
    getUserTaggedProjects
} from "../api/projectApi";
import apiClient from "../api/apiClient";
import ProjectCard from "../components/projects/ProjectCard";

const COLLABORATION_TYPES = [
    { value: "student-student", label: "Student – Student" },
    { value: "student-students", label: "Student – Multiple Students" },
    { value: "students-students", label: "Students – Students Group" },
    { value: "student-faculty", label: "Student – Faculty Mentor" },
    { value: "student-faculties", label: "Student – Multiple Faculty Mentors" },
    { value: "students-faculty", label: "Students – Faculty Mentor" },
    { value: "students-faculties", label: "Students – Multiple Faculty Mentors" },
    { value: "student-client", label: "Student – Industry Client" },
    { value: "students-client", label: "Students – Industry Client" },
    { value: "student-clients", label: "Student – Multiple Industry Clients" },
    { value: "students-clients", label: "Students – Multiple Industry Clients" },
    { value: "faculty-faculty", label: "Faculty – Faculty Research" },
    { value: "faculty-client", label: "Faculty – Industry Client" },
    { value: "faculties-client", label: "Multiple Faculties – Client" },
    { value: "department-faculty", label: "Department – Faculty Lead" },
    { value: "department-students", label: "Department – Student Initiative" },
    { value: "department-client", label: "Department – Commercial Client" },
    { value: "students-department-client", label: "Students – Department – Client" },
    { value: "students-department-faculty-client", label: "Students – Department – Faculty – Client" },
    { value: "students-college", label: "Students – Institutional Project" }
];

const emptyCompletedForm = {
    title: "",
    description: "",
    category: "Contributed Projects",
    collaborationType: "student-student",
    isPrivate: false,
    isPaid: false,
    stipendAmount: "",
    repositoryLink: "",
    projectDocumentPath: "",
    archivedCodeZipPath: ""
};

const emptyWorkRequestForm = {
    title: "",
    description: "",
    category: "Skill-Request Posts",
    collaborationType: "student-student",
    requiredSkills: "",
    isPrivate: false,
    isPaid: false,
    stipendAmount: ""
};

export default function Projects() {
    const [activeTab, setActiveTab] = useState("completed"); // "completed" or "requests"
    const [projects, setProjects] = useState([]);
    const [workRequests, setWorkRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");

    // Form states
    const [completedForm, setCompletedForm] = useState(emptyCompletedForm);
    const [workRequestForm, setWorkRequestForm] = useState(emptyWorkRequestForm);
    const [editingId, setEditingId] = useState(null);

    // File Upload Progress States
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [uploadingCode, setUploadingCode] = useState(false);

    // Collaborator Tagging State & Suggestions
    const [taggedCollaborators, setTaggedCollaborators] = useState([]);
    const [tagRole, setTagRole] = useState("STUDENT");
    const [tagUserId, setTagUserId] = useState("");
    const [tagName, setTagName] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const [userTaggedProjectIds, setUserTaggedProjectIds] = useState([]);

    const [joinStatusMap, setJoinStatusMap] = useState({});
    const [accessStatusMap, setAccessStatusMap] = useState({});
    // workApplicationMap: { workRequestId -> { status, appliedAt } }
    const [workApplicationMap, setWorkApplicationMap] = useState({});
    const role = (localStorage.getItem("userRole") || "").toLowerCase();
    const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username") || "";
    const currentUserRole = role.toUpperCase();

    const canManage = role.includes("admin") || role.includes("department") || role.includes("faculty") || role.includes("client");

    const loadData = async (keyword = "") => {
        setLoading(true);
        try {
            if (activeTab === "completed") {
                const res = keyword ? await searchProjects(keyword) : await getProjects();
                setProjects(res.data || []);
            } else {
                const res = keyword ? await searchWorkRequests(keyword) : await getWorkRequests();
                setWorkRequests(res.data || []);
            }
        } catch (error) {
            setMessage("Unable to load records right now.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(search);

        const userId = localStorage.getItem("userId") || localStorage.getItem("username");
        const uRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();

        if (userId) {
            getUserTaggedProjects(userId, uRole)
                .then((res) => {
                    const ids = (res.data || []).map((t) => t.project ? t.project.id : t.projectId);
                    setUserTaggedProjectIds(ids);
                })
                .catch(() => {});

            import("../api/collaborationApi").then((mod) => {
                mod.getUserJoinRequests(userId, uRole)
                    .then((res) => {
                        const map = {};
                        (res.data || []).forEach((req) => {
                            const pId = req.project ? req.project.id : req.projectId;
                            if (pId) map[pId] = { status: req.status, appliedAt: req.appliedAt };
                        });
                        setJoinStatusMap(map);
                    })
                    .catch(() => {});

                mod.getUserAccessRequests(userId, uRole)
                    .then((res) => {
                        const map = {};
                        (res.data || []).forEach((req) => {
                            const pId = req.project ? req.project.id : req.projectId;
                            if (pId) map[pId] = { status: req.status, requestedAt: req.requestedAt };
                        });
                        setAccessStatusMap(map);
                    })
                    .catch(() => {});

                // Load work request teammate applications submitted by current user
                const domainId = localStorage.getItem("userDomainId") || userId;
                mod.getMyWorkRequestApplications(domainId, uRole)
                    .then((res) => {
                        const map = {};
                        (res.data || []).forEach((app) => {
                            if (app.workRequestId) map[app.workRequestId] = { status: app.status, appliedAt: app.appliedAt };
                        });
                        setWorkApplicationMap(map);
                    })
                    .catch(() => {});
            });
        }
    }, [activeTab, search]);

    // Work Request Apply Modal
    const [workApplyModal, setWorkApplyModal] = useState(null); // null or { req }
    const [workApplyForm, setWorkApplyForm] = useState({ proposedRole: "Teammate", coverNote: "" });

    const handleWorkRequestApply = async (e) => {
        e.preventDefault();
        if (!workApplyModal) return;
        const req = workApplyModal;
        try {
            const { applyToWorkRequest } = await import("../api/collaborationApi");
            const userId = localStorage.getItem("userId") || localStorage.getItem("username") || "";
            const domainId = localStorage.getItem("userDomainId") || userId;
            const uRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
            const uName = localStorage.getItem("userName") || "Applicant";

            await applyToWorkRequest(req.id, {
                applicantIdStr: domainId,
                applicantRole: uRole,
                applicantName: uName,
                proposedRole: workApplyForm.proposedRole,
                coverNote: workApplyForm.coverNote
            });

            // Update local state so the button changes to "Requested"
            setWorkApplicationMap((prev) => ({
                ...prev,
                [req.id]: { status: "PENDING", appliedAt: new Date().toISOString() }
            }));

            setWorkApplyModal(null);
            setWorkApplyForm({ proposedRole: "Teammate", coverNote: "" });
            alert("Teammate request sent! The post owner will be notified.");
        } catch (err) {
            alert(err?.response?.data || err?.message || "Failed to send teammate request. You may have already applied.");
        }
    };

    const handleDocumentUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingDoc(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", "project_documents");
            const res = await apiClient.post("/api/storage/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setCompletedForm(prev => ({ ...prev, projectDocumentPath: res.data.url }));
            setMessage(`Document "${file.name}" uploaded successfully!`);
        } catch {
            setMessage("Failed to upload document file.");
        } finally {
            setUploadingDoc(false);
        }
    };

    const handleCodebaseUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingCode(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", "project_codebases");
            const res = await apiClient.post("/api/storage/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setCompletedForm(prev => ({ ...prev, archivedCodeZipPath: res.data.url }));
            setMessage(`Codebase archive "${file.name}" uploaded successfully!`);
        } catch {
            setMessage("Failed to upload codebase archive file.");
        } finally {
            setUploadingCode(false);
        }
    };

    const handleTagUserIdChange = async (val) => {
        setTagUserId(val);
        if (val.trim().length > 0) {
            try {
                const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username") || "";
                const res = await apiClient.get(`/api/public/p/suggestions?role=${tagRole}&query=${encodeURIComponent(val)}&excludeId=${encodeURIComponent(currentUserId)}`);
                setSuggestions(res.data || []);
                setShowSuggestions(true);
            } catch {
                setSuggestions([]);
            }
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSelectSuggestion = (userItem) => {
        setTagUserId(userItem.userId);
        setTagName(userItem.name);
        setShowSuggestions(false);
    };

    const handleAddCollaboratorTag = () => {
        if (!tagUserId.trim() || !tagName.trim()) {
            alert("Please select or enter both User ID and Name");
            return;
        }

        const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username") || "";
        if (tagUserId.trim().toLowerCase() === currentUserId.toLowerCase()) {
            alert("You cannot tag yourself as a collaborator. Please select a different person.");
            return;
        }

        if (taggedCollaborators.some(c => c.contributorIdStr.toLowerCase() === tagUserId.trim().toLowerCase())) {
            alert("This person is already tagged as a collaborator.");
            return;
        }

        setTaggedCollaborators([
            ...taggedCollaborators,
            {
                contributorRole: tagRole,
                contributorIdStr: tagUserId.trim(),
                contributorName: tagName.trim()
            }
        ]);

        setTagUserId("");
        setTagName("");
        setShowSuggestions(false);
    };

    const handleRemoveCollaboratorTag = (index) => {
        setTaggedCollaborators(taggedCollaborators.filter((_, i) => i !== index));
    };

    const handleCompletedSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        try {
            const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username") || "USER";
            const currentRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();

            const payload = {
                ...completedForm,
                createdByUserId: currentUserId,
                createdByUserRole: currentRole
            };

            let targetProjectId = editingId;

            if (editingId) {
                await updateProject(editingId, payload);
                setMessage("Completed Project updated successfully!");
            } else {
                const res = await createProject(payload);
                targetProjectId = res.data?.id;
                setMessage("Completed Project published successfully!");
            }

            if (targetProjectId && taggedCollaborators.length > 0) {
                for (const c of taggedCollaborators) {
                    await tagContributor(targetProjectId, c.contributorIdStr, c.contributorRole, c.contributorName);
                }
            }

            setCompletedForm(emptyCompletedForm);
            setTaggedCollaborators([]);
            setEditingId(null);
            loadData();
        } catch (error) {
            setMessage("Failed to save project.");
        }
    };

    const handleWorkRequestSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        try {
            const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username") || "USER";
            const currentRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();

            const payload = {
                ...workRequestForm,
                createdByUserId: currentUserId,
                createdByUserRole: currentRole
            };

            if (editingId) {
                await updateWorkRequest(editingId, payload);
                setMessage("Work Request updated successfully!");
            } else {
                await createWorkRequest(payload);
                setMessage("Work / Teammate Request posted successfully!");
            }

            setWorkRequestForm(emptyWorkRequestForm);
            setEditingId(null);
            loadData();
        } catch (error) {
            setMessage("Failed to save work request.");
        }
    };

    const handleVerifyTagClaim = async (projectId) => {
        try {
            const currentUserId = localStorage.getItem("userId") || localStorage.getItem("username");
            const currentRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
            await verifyTag(projectId, currentUserId, currentRole);
            setMessage("Tag verified successfully! Verified Badge claimed and added to your profile.");
            loadData();
        } catch (error) {
            setMessage("Failed to verify tag.");
        }
    };

    const handleAccessRequest = async (project) => {
        const reason = prompt("Enter a brief reason requesting access to this private project's codebase & documentation:");
        if (!reason || !reason.trim()) return;

        try {
            const uId = localStorage.getItem("userId") || localStorage.getItem("username");
            const uRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
            const mod = await import("../api/collaborationApi");
            await mod.submitAccessRequest(project.id, {
                requesterIdStr: uId,
                requesterRole: uRole,
                reason: reason.trim()
            });
            setMessage("Access request submitted successfully!");
            loadData();
        } catch {
            setMessage("Failed to submit access request.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        try {
            if (activeTab === "completed") {
                await deleteProject(id);
            } else {
                await deleteWorkRequest(id);
            }
            setMessage("Deleted successfully.");
            loadData();
        } catch (error) {
            setMessage("Failed to delete record.");
        }
    };

    return (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem 1rem" }}>
            {/* Header & Tabs */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
                <div>
                    <h2 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#111111" }}>
                        Project & Collaboration Hub
                    </h2>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginTop: 4 }}>
                        Explore completed showcase projects with codebases or post work / teammate requests.
                    </p>
                </div>

                <div style={{ display: "flex", background: "#e2e8f0", padding: 4, borderRadius: 10, gap: 4 }}>
                    <button
                        type="button"
                        onClick={() => { setActiveTab("completed"); setEditingId(null); }}
                        style={{
                            padding: "0.55rem 1.2rem",
                            borderRadius: 8,
                            fontWeight: 800,
                            fontSize: "0.88rem",
                            border: "none",
                            cursor: "pointer",
                            background: activeTab === "completed" ? "#ffffff" : "transparent",
                            color: activeTab === "completed" ? "#d90429" : "#475569",
                            boxShadow: activeTab === "completed" ? "0 2px 4px rgba(0,0,0,0.05)" : "none"
                        }}
                    >
                        📁 Completed Projects Store
                    </button>
                    <button
                        type="button"
                        onClick={() => { setActiveTab("requests"); setEditingId(null); }}
                        style={{
                            padding: "0.55rem 1.2rem",
                            borderRadius: 8,
                            fontWeight: 800,
                            fontSize: "0.88rem",
                            border: "none",
                            cursor: "pointer",
                            background: activeTab === "requests" ? "#ffffff" : "transparent",
                            color: activeTab === "requests" ? "#d90429" : "#475569",
                            boxShadow: activeTab === "requests" ? "0 2px 4px rgba(0,0,0,0.05)" : "none"
                        }}
                    >
                        💡 Work & Teammate Requests
                    </button>
                </div>
            </div>

            {message && (
                <div style={{ padding: "0.8rem 1rem", background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 8, color: "#166534", fontWeight: 700, marginBottom: "1.5rem" }}>
                    {message}
                </div>
            )}

            {/* Submission Form Section */}
            <div id="project-form-container" style={{ background: "#ffffff", border: "1.5px solid #e3e3e3", borderRadius: 12, padding: "1.5rem", marginBottom: "2rem" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#111111", marginBottom: "1rem" }}>
                    {editingId ? "Edit Record" : activeTab === "completed" ? "Post Completed Project (With Codebase Upload & Document Upload)" : "Post Work / Teammate Request (With Required Skills)"}
                </h3>

                {activeTab === "completed" ? (
                    <form onSubmit={handleCompletedSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Project Title *</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Autonomous AI Plant Disease Classifier"
                                value={completedForm.title}
                                onChange={(e) => setCompletedForm({ ...completedForm, title: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Description & Showcase Summary *</label>
                            <textarea
                                required
                                rows={3}
                                placeholder="Detail the completed system architecture, methodology, algorithms used, and results..."
                                value={completedForm.description}
                                onChange={(e) => setCompletedForm({ ...completedForm, description: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Category *</label>
                            <select
                                value={completedForm.category}
                                onChange={(e) => setCompletedForm({ ...completedForm, category: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            >
                                <option value="Senior Projects">Senior Projects (Department Showcase)</option>
                                <option value="Contributed Projects">Contributed Projects (Single Person)</option>
                                <option value="Collaboration Projects">Collaboration Projects (Multi-Person Completed)</option>
                                <option value="Client Projects">Client Projects (Industry Deliverable)</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Collaboration Combination *</label>
                            <select
                                value={completedForm.collaborationType}
                                onChange={(e) => setCompletedForm({ ...completedForm, collaborationType: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            >
                                {COLLABORATION_TYPES.map((c) => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>GitHub / Repository Link</label>
                            <input
                                type="url"
                                placeholder="https://github.com/org/repo"
                                value={completedForm.repositoryLink}
                                onChange={(e) => setCompletedForm({ ...completedForm, repositoryLink: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        {/* Direct File Uploads for Document and Codebase Archive */}
                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>
                                📄 Upload Project Documentation (PDF, Word, TXT)
                            </label>
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx,.txt"
                                onChange={handleDocumentUpload}
                                disabled={uploadingDoc}
                                style={{ width: "100%", padding: "0.5rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            />
                            {uploadingDoc && <span style={{ fontSize: "0.8rem", color: "#d90429", fontWeight: 800 }}>⏳ Uploading document file...</span>}
                            {completedForm.projectDocumentPath && (
                                <div style={{ fontSize: "0.8rem", color: "#166534", fontWeight: 800, marginTop: 4 }}>
                                    ✅ Document Uploaded: <a href={completedForm.projectDocumentPath} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", color: "#166534" }}>View Uploaded File</a>
                                </div>
                            )}
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>
                                📦 Upload Codebase Archive (.zip, .jar, .tar, .gz, .rar, .7z)
                            </label>
                            <input
                                type="file"
                                accept=".zip,.jar,.tar,.gz,.rar,.7z"
                                onChange={handleCodebaseUpload}
                                disabled={uploadingCode}
                                style={{ width: "100%", padding: "0.5rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            />
                            {uploadingCode && <span style={{ fontSize: "0.8rem", color: "#d90429", fontWeight: 800 }}>⏳ Uploading codebase archive...</span>}
                            {completedForm.archivedCodeZipPath && (
                                <div style={{ fontSize: "0.8rem", color: "#166534", fontWeight: 800, marginTop: 4 }}>
                                    ✅ Codebase Archive Uploaded: <a href={completedForm.archivedCodeZipPath} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", color: "#166534" }}>Download Uploaded Archive</a>
                                </div>
                            )}
                        </div>

                        {/* Tag Collaborators & Team Members Section with Dynamic Search Suggestions */}
                        <div style={{ gridColumn: "1 / -1", background: "#f8fafc", border: "1.5px dashed #cbd5e1", borderRadius: 10, padding: "1.2rem" }}>
                            <h4 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.6rem" }}>
                                🏷️ Tag Collaborators & Team Members (Search User ID to Auto-fill Name)
                            </h4>

                            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.8rem" }}>
                                <select
                                    value={tagRole}
                                    onChange={(e) => {
                                        setTagRole(e.target.value);
                                        setTagUserId("");
                                        setTagName("");
                                        setSuggestions([]);
                                        setShowSuggestions(false);
                                    }}
                                    style={{ padding: "0.5rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: 6, background: "#ffffff", fontWeight: 700 }}
                                >
                                    <option value="STUDENT">Student Contributor</option>
                                    <option value="FACULTY">Faculty Mentor</option>
                                    <option value="CLIENT">Industry Client</option>
                                    <option value="DEPARTMENT">Department Coordinator</option>
                                </select>

                                {/* User ID Search Input with Interactive Dropdown Suggestions */}
                                <div style={{ position: "relative", minWidth: 240, flex: 1 }}>
                                    <input
                                        type="text"
                                        placeholder={`Search ${tagRole} User ID / Name...`}
                                        value={tagUserId}
                                        onChange={(e) => handleTagUserIdChange(e.target.value)}
                                        style={{ width: "100%", padding: "0.5rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: 6, fontWeight: 700 }}
                                    />
                                    {showSuggestions && suggestions.length > 0 && (
                                        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#ffffff", border: "1.5px solid #d90429", borderRadius: 8, boxShadow: "0 4px 14px rgba(0,0,0,0.15)", zIndex: 100, maxHeight: 200, overflowY: "auto", marginTop: 4 }}>
                                            {suggestions.map((item) => (
                                                <div
                                                    key={item.userId}
                                                    onClick={() => handleSelectSuggestion(item)}
                                                    style={{ padding: "0.55rem 0.8rem", borderBottom: "1px solid #f1f5f9", cursor: "pointer", fontSize: "0.85rem" }}
                                                    onMouseDown={(e) => e.preventDefault()}
                                                >
                                                    <div style={{ color: "#d90429", fontWeight: 900 }}>User ID: {item.userId}</div>
                                                    <div style={{ fontSize: "0.82rem", color: "#334155", fontWeight: 600 }}>Name: {item.name}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <input
                                    type="text"
                                    placeholder="Full Name (Auto-filled)"
                                    value={tagName}
                                    onChange={(e) => setTagName(e.target.value)}
                                    style={{ padding: "0.5rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: 6, minWidth: 220, flex: 1 }}
                                />

                                <button
                                    type="button"
                                    onClick={handleAddCollaboratorTag}
                                    style={{ padding: "0.5rem 1rem", background: "#0f172a", color: "#ffffff", border: "none", borderRadius: 6, fontWeight: 800, cursor: "pointer" }}
                                >
                                    + Add Tag
                                </button>
                            </div>

                            {taggedCollaborators.length > 0 && (
                                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                                    {taggedCollaborators.map((tag, idx) => (
                                        <span key={idx} style={{ background: "#e2e8f0", border: "1px solid #cbd5e1", padding: "0.3rem 0.7rem", borderRadius: 20, fontSize: "0.82rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                            👤 {tag.contributorName} ({tag.contributorRole} | User ID: {tag.contributorIdStr})
                                            <button type="button" onClick={() => handleRemoveCollaboratorTag(idx)} style={{ background: "transparent", border: "none", color: "#d90429", fontWeight: 900, cursor: "pointer" }}>×</button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", gridColumn: "1 / -1", paddingTop: "0.5rem" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 800, fontSize: "0.85rem", cursor: "pointer" }}>
                                <input
                                    type="checkbox"
                                    checked={completedForm.isPrivate}
                                    onChange={(e) => setCompletedForm({ ...completedForm, isPrivate: e.target.checked })}
                                />
                                Make Project Private (Requires Access Request to view code & PDF)
                            </label>
                        </div>

                        <div style={{ gridColumn: "1 / -1", textAlign: "right" }}>
                            <button
                                type="submit"
                                style={{ padding: "0.7rem 1.5rem", background: "#d90429", color: "#ffffff", border: "none", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}
                            >
                                {editingId ? "Update Project" : "Publish Completed Project"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleWorkRequestSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Work Request Title *</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Looking for React & Python ML Contributor for Agritech Startup"
                                value={workRequestForm.title}
                                onChange={(e) => setWorkRequestForm({ ...workRequestForm, title: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Work Request Overview & Objectives *</label>
                            <textarea
                                required
                                rows={3}
                                placeholder="Explain the project idea, role expectations, workload, and team goals..."
                                value={workRequestForm.description}
                                onChange={(e) => setWorkRequestForm({ ...workRequestForm, description: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Required Skills & Tech Stack *</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. React, Spring Boot, PyTorch, Docker"
                                value={workRequestForm.requiredSkills}
                                onChange={(e) => setWorkRequestForm({ ...workRequestForm, requiredSkills: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6 }}
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Collaboration Combination *</label>
                            <select
                                value={workRequestForm.collaborationType}
                                onChange={(e) => setWorkRequestForm({ ...workRequestForm, collaborationType: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            >
                                {COLLABORATION_TYPES.map((c) => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, color: "#111111", marginBottom: 4 }}>Category *</label>
                            <select
                                value={workRequestForm.category}
                                onChange={(e) => setWorkRequestForm({ ...workRequestForm, category: e.target.value })}
                                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6, background: "#ffffff" }}
                            >
                                <option value="Skill-Request Posts">Skill-Request Posts (Teammate Finder)</option>
                                <option value="Collaboration Requests">Collaboration Requests</option>
                                <option value="Client Opportunities">Client Opportunities</option>
                            </select>
                        </div>

                        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", gridColumn: "1 / -1", paddingTop: "0.5rem" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 800, fontSize: "0.85rem", cursor: "pointer" }}>
                                <input
                                    type="checkbox"
                                    checked={workRequestForm.isPaid}
                                    onChange={(e) => setWorkRequestForm({ ...workRequestForm, isPaid: e.target.checked })}
                                />
                                Offer Paid Stipend
                            </label>

                            {workRequestForm.isPaid && (
                                <input
                                    type="text"
                                    placeholder="Stipend Amount (e.g. ₹5,000 / month)"
                                    value={workRequestForm.stipendAmount}
                                    onChange={(e) => setWorkRequestForm({ ...workRequestForm, stipendAmount: e.target.value })}
                                    style={{ padding: "0.4rem 0.8rem", border: "1.5px solid #e3e3e3", borderRadius: 6, fontSize: "0.85rem" }}
                                />
                            )}
                        </div>

                        <div style={{ gridColumn: "1 / -1", textAlign: "right" }}>
                            <button
                                type="submit"
                                style={{ padding: "0.7rem 1.5rem", background: "#d90429", color: "#ffffff", border: "none", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}
                            >
                                {editingId ? "Update Request" : "Post Work Request"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Search Input */}
            <div style={{ marginBottom: "1.5rem" }}>
                <input
                    type="text"
                    placeholder={activeTab === "completed" ? "Search completed projects..." : "Search work requests by skill, title, category..."}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ width: "100%", padding: "0.75rem 1rem", border: "1.5px solid #cbd5e1", borderRadius: 10, fontSize: "0.95rem" }}
                />
            </div>

            {/* List Section */}
            {loading ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#64748b", fontWeight: 700 }}>Loading records...</div>
            ) : activeTab === "completed" ? (
                projects.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "3rem", background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#64748b" }}>
                        No completed projects found in showcase store.
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                        {projects.map((p) => (
                            <ProjectCard
                                key={p.id}
                                project={p}
                                joinStatus={joinStatusMap[p.id]}
                                accessStatus={accessStatusMap[p.id]}
                                isTaggedContributor={userTaggedProjectIds.includes(p.id)}
                                onVerifyTag={handleVerifyTagClaim}
                                onAccessRequest={handleAccessRequest}
                                canManage={canManage}
                                canDelete={canManage}
                                onEdit={(item) => {
                                    setEditingId(item.id);
                                    setCompletedForm({
                                        title: item.title || "",
                                        description: item.description || "",
                                        category: item.category || "Contributed Projects",
                                        collaborationType: item.collaborationType || "student-student",
                                        isPrivate: item.isPrivate || false,
                                        isPaid: item.isPaid || false,
                                        stipendAmount: item.stipendAmount || "",
                                        repositoryLink: item.repositoryLink || "",
                                        projectDocumentPath: item.projectDocumentPath || "",
                                        archivedCodeZipPath: item.archivedCodeZipPath || ""
                                    });
                                    const elem = document.getElementById("project-form-container");
                                    if (elem) elem.scrollIntoView({ behavior: "smooth" });
                                }}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )
            ) : (
                workRequests.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "3rem", background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#64748b" }}>
                        No active work requests found.
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                        {workRequests.map((req) => (
                            <div key={req.id} style={{ background: "#ffffff", border: "1.5px solid #cbd5e1", borderRadius: 12, padding: "1.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                                    <div>
                                        <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111111" }}>{req.title}</h3>
                                        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.25rem" }}>
                                            <span style={{ fontSize: "0.82rem", color: "#d90429", fontWeight: 800 }}>{req.category}</span>
                                            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>|</span>
                                            <span style={{ fontSize: "0.82rem", color: "#475569" }}>
                                                Posted by: <strong>{req.createdBy || "User"} ({req.createdByUserRole || "Member"})</strong>
                                            </span>
                                        </div>
                                    </div>
                                    {req.collaborationType && (
                                        <span style={{ background: "#f1f5f9", color: "#334155", padding: "0.25rem 0.65rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: "1.5px solid #cbd5e1" }}>
                                            {req.collaborationType}
                                        </span>
                                    )}
                                </div>

                                <p style={{ color: "#334155", margin: "0.8rem 0", fontSize: "0.92rem", lineHeight: 1.5 }}>
                                    {req.description}
                                </p>

                                {req.requiredSkills && (
                                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                                        {req.requiredSkills.split(",").map((s, i) => (
                                            <span key={i} style={{ background: "#eff6ff", color: "#1d4ed8", padding: "0.2rem 0.6rem", borderRadius: 6, fontSize: "0.8rem", fontWeight: 700, border: "1px solid #bfdbfe" }}>
                                                {s.trim()}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
                                    {/* Smart Teammate Request Button */}
                                    {(() => {
                                        const reqOwnerId = String(req.createdByUserId || req.createdBy || "").toLowerCase().trim();
                                        const loggedUser = (localStorage.getItem("username") || localStorage.getItem("userDomainId") || localStorage.getItem("userId") || "").toLowerCase().trim();
                                        const isOwner = reqOwnerId && loggedUser && (reqOwnerId === loggedUser || reqOwnerId.includes(loggedUser) || loggedUser.includes(reqOwnerId));
                                        const appEntry = workApplicationMap[req.id];
                                        const appStatus = appEntry?.status;
                                        const appTime = appEntry?.appliedAt;
                                        const expired = appStatus === "PENDING" && appTime && (Date.now() - new Date(appTime).getTime()) > 86400000;
                                        const remainHrs = appTime ? Math.max(1, Math.ceil((86400000 - (Date.now() - new Date(appTime).getTime())) / 3600000)) : 24;

                                        if (isOwner) {
                                            return (
                                                <span style={{ padding: "0.5rem 1rem", background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 8, color: "#166534", fontWeight: 800, fontSize: "0.83rem", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                                    ✅ Your Post — View Applications in Notifications
                                                </span>
                                            );
                                        }
                                        if (appStatus === "ACCEPTED") {
                                            return (
                                                <span style={{ padding: "0.5rem 1rem", background: "#ecfdf5", border: "1.5px solid #6ee7b7", borderRadius: 8, color: "#059669", fontWeight: 800, fontSize: "0.83rem", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                                    🎉 Teammate Request Accepted!
                                                </span>
                                            );
                                        }
                                        if (appStatus === "REJECTED" && !expired) {
                                            return (
                                                <button type="button" onClick={() => { setWorkApplyModal(req); setWorkApplyForm({ proposedRole: "Teammate", coverNote: "" }); }}
                                                    style={{ padding: "0.5rem 1rem", background: "#fef2f2", color: "#dc2626", border: "1.5px solid #fecdd3", borderRadius: 8, fontWeight: 800, cursor: "pointer", fontSize: "0.83rem" }}>
                                                    ❌ Request Declined — Re-Apply
                                                </button>
                                            );
                                        }
                                        if (appStatus === "PENDING" && !expired) {
                                            return (
                                                <button disabled style={{ padding: "0.5rem 1rem", background: "#fffbeb", color: "#b45309", border: "1.5px solid #fde68a", borderRadius: 8, fontWeight: 800, fontSize: "0.83rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "not-allowed" }}>
                                                    ⏳ Request Sent — Pending ({remainHrs}h left)
                                                </button>
                                            );
                                        }
                                        return (
                                            <button type="button" onClick={() => { setWorkApplyModal(req); setWorkApplyForm({ proposedRole: "Teammate", coverNote: "" }); }}
                                                style={{ padding: "0.5rem 1rem", background: "#d90429", color: "#ffffff", border: "none", borderRadius: 8, fontWeight: 800, cursor: "pointer", fontSize: "0.85rem" }}>
                                                🤝 {expired ? "Re-send Teammate Request (Expired)" : "Send Teammate Request"}
                                            </button>
                                        );
                                    })()}

                                    {canManage && (
                                        <div style={{ display: "flex", gap: "0.5rem" }}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(req.id);
                                                    setWorkRequestForm({
                                                        title: req.title || "",
                                                        description: req.description || "",
                                                        category: req.category || "Skill-Request Posts",
                                                        collaborationType: req.collaborationType || "student-student",
                                                        requiredSkills: req.requiredSkills || "",
                                                        isPrivate: req.isPrivate || false,
                                                        isPaid: req.isPaid || false,
                                                        stipendAmount: req.stipendAmount || ""
                                                    });
                                                    const elem = document.getElementById("project-form-container");
                                                    if (elem) elem.scrollIntoView({ behavior: "smooth" });
                                                }}
                                                style={{ padding: "0.4rem 0.8rem", borderRadius: 6, background: "#fafafa", border: "1.5px solid #e3e3e3", color: "#111111", cursor: "pointer", fontWeight: 700 }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(req.id)}
                                                style={{ padding: "0.4rem 0.8rem", borderRadius: 6, background: "#fef2f2", border: "1.5px solid #fecdd3", color: "#d90429", cursor: "pointer", fontWeight: 700 }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* Work Request Apply Modal */}
            {workApplyModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "1rem" }}>
                    <div style={{ background: "#ffffff", borderRadius: 14, padding: "2rem", width: "100%", maxWidth: 500, boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
                        <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.2rem", fontWeight: 800, color: "#111111" }}>
                            🤝 Send Teammate Request
                        </h3>
                        <p style={{ margin: "0 0 1.2rem 0", fontSize: "0.88rem", color: "#475569" }}>
                            Applying to: <strong>{workApplyModal.title}</strong>
                        </p>

                        <form onSubmit={handleWorkRequestApply} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                            <div>
                                <label style={{ fontWeight: 700, fontSize: "0.85rem", color: "#334155", display: "block", marginBottom: "0.35rem" }}>
                                    Your Proposed Role / Contribution
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={workApplyForm.proposedRole}
                                    onChange={(e) => setWorkApplyForm({ ...workApplyForm, proposedRole: e.target.value })}
                                    placeholder="e.g. Frontend Developer, Co-Researcher, Data Analyst..."
                                    style={{ width: "100%", padding: "0.55rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: "0.9rem", boxSizing: "border-box" }}
                                />
                            </div>
                            <div>
                                <label style={{ fontWeight: 700, fontSize: "0.85rem", color: "#334155", display: "block", marginBottom: "0.35rem" }}>
                                    Cover Note <span style={{ fontWeight: 400, color: "#94a3b8" }}>(optional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={workApplyForm.coverNote}
                                    onChange={(e) => setWorkApplyForm({ ...workApplyForm, coverNote: e.target.value })}
                                    placeholder="Briefly introduce yourself and why you are the right fit..."
                                    style={{ width: "100%", padding: "0.55rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: "0.9rem", resize: "vertical", boxSizing: "border-box" }}
                                />
                            </div>
                            <div style={{ display: "flex", gap: "0.8rem", justifyContent: "flex-end", marginTop: "0.4rem" }}>
                                <button type="button" onClick={() => setWorkApplyModal(null)}
                                    style={{ padding: "0.55rem 1.2rem", background: "#f1f5f9", border: "1.5px solid #cbd5e1", borderRadius: 8, fontWeight: 700, cursor: "pointer", color: "#334155" }}>
                                    Cancel
                                </button>
                                <button type="submit"
                                    style={{ padding: "0.55rem 1.4rem", background: "#d90429", color: "#ffffff", border: "none", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>
                                    Send Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
