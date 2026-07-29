import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import {
    FaBookOpen,
    FaTrophy,
    FaCalendarDays,
    FaBuildingColumns,
    FaArrowRight,
    FaThumbsUp,
    FaPlus,
    FaHandshake,
    FaCheck,
    FaXmark,
    FaUserGroup,
    FaX,
    FaPenToSquare,
    FaTrash,
    FaCheckDouble
} from "react-icons/fa6";
import "./ResearchAndEvents.css";

export default function ResearchAndEvents() {
    const [tab, setTab] = useState("research");
    const [papers, setPapers] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal state for creating Research / Innovation Post
    const [showPaperModal, setShowPaperModal] = useState(false);
    const [paperForm, setPaperForm] = useState({
        title: "",
        journal: "",
        category: "INNOVATION",
        requiredMembersCount: 2,
        allowJoinRequests: true,
        abstractText: "",
        paperUrl: ""
    });

    // Modal state for creating Event
    const [showEventModal, setShowEventModal] = useState(false);
    const [eventForm, setEventForm] = useState({ title: "", description: "", eventType: "HACKATHON", eventDate: "", organizer: "" });

    // Modal state for submitting Research Collaboration Request
    const [collabModalPaper, setCollabModalPaper] = useState(null);
    const [collabForm, setCollabForm] = useState({ proposedRole: "Co-Author / Researcher", coverNote: "" });

    // State for viewing collaboration requests on author's papers
    const [myCollabRequests, setMyCollabRequests] = useState([]);
    const [showAuthorCollabCenter, setShowAuthorCollabCenter] = useState(false);

    const userId = localStorage.getItem("userId") || "1";
    const userRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
    const userName = localStorage.getItem("userName") || "User";
    const userDomainId = localStorage.getItem("userDomainId") || userId;

    // Track per-paper collaboration request status sent by current user
    const [collabSentMap, setCollabSentMap] = useState({}); // paperId -> { status, proposedRole }

    const isAuthorRole = ["COLLEGE", "DEPARTMENT", "FACULTY", "CLIENT"].includes(userRole);
    // Students, faculty who aren't the owner, and anyone can send collaboration requests
    const canSendCollabRequest = true;

    const loadData = async () => {
        setLoading(true);
        try {
            if (tab === "research") {
                const res = await apiClient.get("/api/research/papers");
                setPapers(res.data || []);
            } else {
                const res = await apiClient.get("/api/events");
                setEvents(res.data || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadMyCollabRequests = async () => {
        if (!isAuthorRole) return;
        try {
            const allPapersRes = await apiClient.get("/api/research/papers");
            const allPapers = allPapersRes.data || [];
            const myPapers = allPapers.filter(
                (p) => String(p.authorId) === String(userDomainId) || String(p.authorId) === String(userId)
            );

            let reqs = [];
            for (let paper of myPapers) {
                try {
                    const rRes = await apiClient.get(`/api/research/papers/${paper.id}/collaboration-requests`);
                    const mapped = (rRes.data || []).map((r) => ({ ...r, paperTitle: paper.title }));
                    reqs = [...reqs, ...mapped];
                } catch { /* ignore */ }
            }
            setMyCollabRequests(reqs);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadData();
        if (isAuthorRole) {
            loadMyCollabRequests();
        }
        // Load requests sent by current user so we can show "Request Sent" per paper
        const loadMySentRequests = async () => {
            try {
                const res = await apiClient.get(`/api/research/papers/user-collaboration-requests?applicantId=${encodeURIComponent(userId)}&applicantRole=${userRole}`);
                const map = {};
                (res.data || []).forEach((r) => {
                    if (r.paperId) map[String(r.paperId)] = { status: r.status, proposedRole: r.proposedRole };
                });
                setCollabSentMap(map);
            } catch { /* ignore */ }
        };
        loadMySentRequests();
    }, [tab]);

    // Upvote Research Paper
    const handleUpvotePaper = async (paperId) => {
        try {
            const res = await apiClient.post(`/api/research/papers/${paperId}/like`, {
                userId: String(userId),
                userRole
            });
            setPapers((prev) => prev.map((p) => (p.id === paperId ? res.data : p)));
        } catch (err) {
            console.error(err);
        }
    };

    // Upvote Event
    const handleUpvoteEvent = async (eventId) => {
        try {
            const res = await apiClient.post(`/api/events/${eventId}/like`, {
                userId: String(userId),
                userRole
            });
            setEvents((prev) => prev.map((e) => (e.id === eventId ? res.data : e)));
        } catch (err) {
            console.error(err);
        }
    };

    // Edit Paper state
    const [editingPaperId, setEditingPaperId] = useState(null);

    // Edit Event state
    const [editingEventId, setEditingEventId] = useState(null);

    const handleStartEditPaper = (p) => {
        setEditingPaperId(p.id);
        setPaperForm({
            title: p.title || "",
            journal: p.journal || "",
            category: p.category || "INNOVATION",
            requiredMembersCount: p.requiredMembersCount || 2,
            allowJoinRequests: p.allowJoinRequests !== false,
            abstractText: p.abstractText || "",
            paperUrl: p.paperUrl || ""
        });
        setShowPaperModal(true);
    };

    const handleStartEditEvent = (e) => {
        setEditingEventId(e.id);
        setEventForm({
            title: e.title || "",
            description: e.description || "",
            eventType: e.eventType || "HACKATHON",
            eventDate: e.eventDate || "",
            organizer: e.organizer || userName
        });
        setShowEventModal(true);
    };

    const handleDeletePaper = async (paperId) => {
        if (!window.confirm("Are you sure you want to permanently delete this Research / Innovation post?")) return;
        try {
            await apiClient.delete(`/api/research/papers/${paperId}`);
            alert("Post deleted successfully!");
            loadData();
        } catch (err) {
            alert("Failed to delete post: " + (err?.response?.data?.message || err.message));
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!window.confirm("Are you sure you want to permanently delete this Event / Hackathon announcement?")) return;
        try {
            await apiClient.delete(`/api/events/${eventId}`);
            alert("Event deleted successfully!");
            loadData();
        } catch (err) {
            alert("Failed to delete event: " + (err?.response?.data?.message || err.message));
        }
    };

    // Create / Update Research Paper
    const handleSavePaper = async (e) => {
        e.preventDefault();
        if (!paperForm.title.trim()) return alert("Title is required");

        const payload = {
            ...paperForm,
            authorId: String(userDomainId),
            authorRole: userRole,
            authorName: userName
        };

        try {
            if (editingPaperId) {
                await apiClient.put(`/api/research/papers/${editingPaperId}`, payload);
                alert("Research / Innovation post updated successfully!");
            } else {
                await apiClient.post("/api/research/papers", payload);
                alert("Research / Innovation post published successfully!");
            }
            setShowPaperModal(false);
            setEditingPaperId(null);
            setPaperForm({ title: "", journal: "", category: "INNOVATION", requiredMembersCount: 2, allowJoinRequests: true, abstractText: "", paperUrl: "" });
            loadData();
        } catch (err) {
            alert(err?.response?.data?.message || "Failed to save paper.");
        }
    };

    // Create / Update Event
    const handleSaveEvent = async (e) => {
        e.preventDefault();
        if (!eventForm.title.trim()) return alert("Title is required");

        const payload = {
            ...eventForm,
            organizer: eventForm.organizer || userName,
            authorId: String(userDomainId),
            authorRole: userRole,
            authorName: userName
        };

        try {
            if (editingEventId) {
                await apiClient.put(`/api/events/${editingEventId}`, payload);
                alert("Event / Hackathon updated successfully!");
            } else {
                await apiClient.post("/api/events", payload);
                alert("Event / Hackathon published successfully!");
            }
            setShowEventModal(false);
            setEditingEventId(null);
            setEventForm({ title: "", description: "", eventType: "HACKATHON", eventDate: "", organizer: "" });
            loadData();
        } catch (err) {
            alert(err?.response?.data?.message || "Failed to save event.");
        }
    };

    // Submit Collaboration Request
    const handleSubmitCollabRequest = async (e) => {
        e.preventDefault();
        if (!collabModalPaper) return;

        // Prevent the author from requesting collaboration on their own post
        const paperId = collabModalPaper.id;
        const isOwner =
            String(collabModalPaper.authorId || "").toLowerCase() === String(userDomainId).toLowerCase() ||
            String(collabModalPaper.authorId || "").toLowerCase() === String(userId).toLowerCase();
        if (isOwner) {
            alert("You cannot request collaboration on your own post.");
            setCollabModalPaper(null);
            return;
        }

        const payload = {
            applicantId: String(userDomainId || userId),
            applicantRole: userRole,
            applicantName: userName,
            proposedRole: collabForm.proposedRole,
            coverNote: collabForm.coverNote
        };

        try {
            await apiClient.post(`/api/research/papers/${paperId}/collaboration-requests`, payload);
            setCollabSentMap((prev) => ({ ...prev, [String(paperId)]: { status: "PENDING", proposedRole: payload.proposedRole } }));
            alert("Collaboration request submitted! The post owner will be notified.");
            setCollabModalPaper(null);
            setCollabForm({ proposedRole: "Co-Author / Researcher", coverNote: "" });
        } catch (err) {
            alert(err?.response?.data?.message || "Failed to submit request. You may have already submitted one.");
        }
    };

    // Author Decision on Collaboration Request
    const handleCollabDecision = async (requestId, accept) => {
        try {
            await apiClient.put(`/api/research/papers/collaboration-requests/${requestId}?accept=${accept}`);
            alert(accept ? "Collaboration request ACCEPTED!" : "Collaboration request REJECTED.");
            loadMyCollabRequests();
        } catch {
            alert("Failed to review request.");
        }
    };

    return (
        <div className="re-container" style={{ maxWidth: 1000, margin: "0 auto", padding: "2rem 1rem" }}>
            
            {/* Header & Tabs */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
                <div className="re-tabs" style={{ margin: 0 }}>
                    <button
                        className={`re-tab-btn ${tab === "research" ? "active" : ""}`}
                        onClick={() => setTab("research")}
                    >
                        <FaBookOpen /> Research Papers &amp; Patents
                    </button>
                    <button
                        className={`re-tab-btn ${tab === "events" ? "active" : ""}`}
                        onClick={() => setTab("events")}
                    >
                        <FaTrophy /> Hackathons &amp; Events
                    </button>
                </div>

                {/* Create & Decision Action Buttons */}
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {isAuthorRole && (
                        <>
                            {tab === "research" ? (
                                <button
                                    className="re-tab-btn active"
                                    style={{ background: "#dc2626", color: "#fff", borderColor: "#dc2626" }}
                                    onClick={() => setShowPaperModal(true)}
                                >
                                    <FaPlus /> Post Research Paper
                                </button>
                            ) : (
                                <button
                                    className="re-tab-btn active"
                                    style={{ background: "#dc2626", color: "#fff", borderColor: "#dc2626" }}
                                    onClick={() => setShowEventModal(true)}
                                >
                                    <FaPlus /> Announce Event
                                </button>
                            )}

                            {myCollabRequests.length > 0 && (
                                <button
                                    className="re-tab-btn"
                                    style={{ background: "#059669", color: "#fff", border: "none" }}
                                    onClick={() => setShowAuthorCollabCenter(!showAuthorCollabCenter)}
                                >
                                    <FaHandshake /> Collaboration Inbox ({myCollabRequests.filter(r => r.status === "PENDING").length})
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Read-Only Notice for Students */}
            {!isAuthorRole && (
                <div style={{ padding: "1rem 1.2rem", borderRadius: 8, background: "#f8fafc", border: "1px solid #cbd5e1", color: "#475569", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
                    <strong style={{ color: "#0f172a" }}>Read &amp; Collaborate Access:</strong> Students can read publications, upvote entries, and request research collaborations. Publishing new research papers or hackathons is restricted to College, Department, Faculty, and Clients.
                </div>
            )}

            {/* Author Collaboration Requests Center */}
            {isAuthorRole && showAuthorCollabCenter && (
                <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: 10, border: "1px solid #eaecf0", marginBottom: "2rem", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
                    <h3 style={{ margin: "0 0 1rem 0", color: "#0f172a", fontSize: "1.1rem" }}>
                        Research Collaboration Requests ({myCollabRequests.length})
                    </h3>
                    {myCollabRequests.length === 0 ? (
                        <p style={{ color: "#64748b" }}>No collaboration requests received yet.</p>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                            {myCollabRequests.map((req) => (
                                <div key={req.id} style={{ padding: "1rem", borderRadius: 8, border: "1px solid #e2e8f0", background: req.status === "PENDING" ? "#fff" : "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.8rem" }}>
                                    <div>
                                        <span style={{ fontWeight: 800, color: "#0f172a" }}>Paper: {req.paperTitle}</span>
                                        <p style={{ margin: "0.2rem 0", fontSize: "0.88rem", color: "#334155" }}>
                                            Applicant: <strong>{req.applicantName} ({req.applicantRole})</strong> — Proposed Role: <span style={{ color: "#dc2626", fontWeight: 700 }}>{req.proposedRole}</span>
                                        </p>
                                        {req.coverNote && <p style={{ margin: 0, fontSize: "0.82rem", color: "#64748b", fontStyle: "italic" }}>"{req.coverNote}"</p>}
                                    </div>
                                    {req.status === "PENDING" ? (
                                        <div style={{ display: "flex", gap: "0.5rem" }}>
                                            <button style={{ padding: "0.4rem 0.8rem", background: "#059669", color: "#fff", border: "none", borderRadius: 6, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }} onClick={() => handleCollabDecision(req.id, true)}>
                                                <FaCheck /> Accept
                                            </button>
                                            <button style={{ padding: "0.4rem 0.8rem", background: "#dc2626", color: "#fff", border: "none", borderRadius: 6, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }} onClick={() => handleCollabDecision(req.id, false)}>
                                                <FaXmark /> Reject
                                            </button>
                                        </div>
                                    ) : (
                                        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: req.status === "ACCEPTED" ? "#059669" : "#dc2626" }}>{req.status}</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Main Content Feed */}
            {loading ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#cbd5e1" }}>Loading Publications &amp; Events...</div>
            ) : tab === "research" ? (
                <div>
                    {papers.length === 0 ? (
                        <div className="re-card" style={{ textAlign: "center", color: "#94a3b8" }}>
                            <h3>No published research papers yet</h3>
                            <p>Faculty mentors and department leads can publish research papers and patent documentation here.</p>
                        </div>
                    ) : (
                        papers.map((p) => {
                            const isPaperOwner =
                                String(p.authorId || "").toLowerCase() === String(userDomainId).toLowerCase() ||
                                String(p.authorId || "").toLowerCase() === String(userId).toLowerCase() ||
                                (p.authorName && String(p.authorName).toLowerCase() === String(userName).toLowerCase());

                            const canEditDeletePaper =
                                isPaperOwner ||
                                userRole === "COLLEGE" ||
                                userRole === "ADMIN" ||
                                (userRole === "DEPARTMENT" && (p.authorRole === "FACULTY" || p.authorRole === "STUDENT" || p.authorRole === "CLIENT" || p.authorRole === "DEPARTMENT"));

                            return (
                                <div key={p.id} className="re-card" style={{ background: "#ffffff", borderRadius: 12, padding: "1.5rem", marginBottom: "1.2rem", border: "1px solid #eaecf0" }}>
                                    <div className="re-card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.8rem" }}>
                                        <div>
                                            <h3 className="re-title" style={{ margin: 0, color: "#0f172a", fontSize: "1.2rem" }}>{p.title}</h3>
                                            <span style={{ fontSize: "0.8rem", color: "#dc2626", fontWeight: 700, marginTop: "0.3rem", display: "inline-block" }}>
                                                Published by: {p.authorName || "Faculty / Dept"} ({p.authorRole || "FACULTY"})
                                            </span>
                                        </div>
                                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                            {p.category && (
                                                <span style={{ background: "#eff6ff", color: "#2563eb", padding: "0.3rem 0.8rem", borderRadius: 6, fontWeight: 700, fontSize: "0.8rem" }}>
                                                    {p.category}
                                                </span>
                                            )}
                                            <span className="re-badge" style={{ background: "#fef2f2", color: "#dc2626", padding: "0.3rem 0.8rem", borderRadius: 6, fontWeight: 700, fontSize: "0.8rem" }}>
                                                {p.journal || "Publication"}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="re-desc" style={{ color: "#475569", lineHeight: 1.6, marginBottom: "1rem" }}>{p.abstractText}</p>

                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", borderTop: "1px solid #f1f5f9", paddingTop: "0.8rem" }}>
                                        <div style={{ display: "flex", gap: "0.8rem", alignItems: "center", flexWrap: "wrap" }}>
                                            {/* Upvote Button */}
                                            <button
                                                type="button"
                                                onClick={() => handleUpvotePaper(p.id)}
                                                style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "0.4rem 0.8rem", color: "#0f172a", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                                            >
                                                <FaThumbsUp style={{ color: "#dc2626" }} /> Upvote ({p.upvotesCount || 0})
                                            </button>

                                            {/* Request Collaboration Button - show status if already sent */}
                                            {isPaperOwner ? (
                                                <span style={{ padding: "0.4rem 0.8rem", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 6, color: "#166534", fontWeight: 700, fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                                    <FaCheckDouble /> Your Post (Owner)
                                                </span>
                                            ) : collabSentMap[String(p.id)] ? (() => {
                                                const sent = collabSentMap[String(p.id)];
                                                const isAccepted = sent.status === "ACCEPTED";
                                                const isRejected = sent.status === "REJECTED";
                                                return (
                                                    <span style={{
                                                        padding: "0.4rem 0.9rem",
                                                        background: isAccepted ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb",
                                                        border: `1px solid ${isAccepted ? "#6ee7b7" : isRejected ? "#fca5a5" : "#fde68a"}`,
                                                        borderRadius: 6,
                                                        color: isAccepted ? "#059669" : isRejected ? "#dc2626" : "#b45309",
                                                        fontWeight: 700,
                                                        fontSize: "0.8rem",
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        gap: "0.3rem"
                                                    }}>
                                                        {isAccepted ? <FaCheck /> : isRejected ? <FaXmark /> : <FaHandshake />}
                                                        {isAccepted ? "Collaboration Accepted" : isRejected ? "Request Rejected" : "Request Sent — Pending"}
                                                    </span>
                                                );
                                            })() : p.allowJoinRequests !== false && (
                                                <button
                                                    type="button"
                                                    onClick={() => setCollabModalPaper(p)}
                                                    style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 6, padding: "0.4rem 0.8rem", color: "#1d4ed8", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                                                >
                                                    <FaHandshake /> Request Collaboration
                                                </button>
                                            )}

                                            {/* Edit & Delete Actions for Owners & Managers */}
                                            {canEditDeletePaper && (
                                                <div style={{ display: "flex", gap: "0.4rem" }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStartEditPaper(p)}
                                                        style={{ background: "#fef3c7", border: "1px solid #fde68a", color: "#d97706", borderRadius: 6, padding: "0.4rem 0.7rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                                    >
                                                        <FaPenToSquare /> Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeletePaper(p.id)}
                                                        style={{ background: "#fef2f2", border: "1px solid #fecdd3", color: "#dc2626", borderRadius: 6, padding: "0.4rem 0.7rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                                    >
                                                        <FaTrash /> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {p.paperUrl && (
                                            <a href={p.paperUrl} target="_blank" rel="noreferrer" style={{ color: "#dc2626", fontWeight: 700, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                                Read Full Paper <FaArrowRight />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            ) : (
                <div>
                    {events.length === 0 ? (
                        <div className="re-card" style={{ textAlign: "center", color: "#94a3b8" }}>
                            <h3>No upcoming hackathons or events listed</h3>
                            <p>Department and Client hackathons will be announced here.</p>
                        </div>
                    ) : (
                        events.map((e) => {
                            const isEventOwner =
                                String(e.authorId || "").toLowerCase() === String(userDomainId).toLowerCase() ||
                                String(e.authorId || "").toLowerCase() === String(userId).toLowerCase() ||
                                (e.authorName && String(e.authorName).toLowerCase() === String(userName).toLowerCase()) ||
                                (e.organizer && String(e.organizer).toLowerCase() === String(userName).toLowerCase());

                            const canEditDeleteEvent =
                                isEventOwner ||
                                userRole === "COLLEGE" ||
                                userRole === "ADMIN" ||
                                (userRole === "DEPARTMENT" && (e.authorRole === "FACULTY" || e.authorRole === "STUDENT" || e.authorRole === "CLIENT" || e.authorRole === "DEPARTMENT"));

                            return (
                                <div key={e.id} className="re-card" style={{ background: "#ffffff", borderRadius: 12, padding: "1.5rem", marginBottom: "1.2rem", border: "1px solid #eaecf0" }}>
                                    <div className="re-card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.8rem" }}>
                                        <h3 className="re-title" style={{ margin: 0, color: "#0f172a", fontSize: "1.2rem" }}>{e.title}</h3>
                                        <span className="re-badge" style={{ background: "#eff6ff", color: "#1d4ed8", padding: "0.3rem 0.8rem", borderRadius: 6, fontWeight: 700, fontSize: "0.8rem" }}>
                                            {e.eventType}
                                        </span>
                                    </div>

                                    <p className="re-desc" style={{ color: "#475569", lineHeight: 1.6, marginBottom: "1rem" }}>{e.description}</p>

                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", borderTop: "1px solid #f1f5f9", paddingTop: "0.8rem" }}>
                                        <div style={{ display: "flex", gap: "1rem", fontSize: "0.85rem", color: "#64748b" }}>
                                            <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                                                <FaCalendarDays style={{ color: "#dc2626" }} /> Date: {e.eventDate || "TBA"}
                                            </span>
                                            <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                                                <FaBuildingColumns style={{ color: "#dc2626" }} /> Organizer: {e.organizer || "University Innovation Cell"}
                                            </span>
                                        </div>

                                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                            {/* Upvote Event */}
                                            <button
                                                type="button"
                                                onClick={() => handleUpvoteEvent(e.id)}
                                                style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "0.4rem 0.8rem", color: "#0f172a", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                                            >
                                                <FaThumbsUp style={{ color: "#dc2626" }} /> Upvote ({e.upvotesCount || 0})
                                            </button>

                                            {/* Edit & Delete Actions for Authorized Users */}
                                            {canEditDeleteEvent && (
                                                <div style={{ display: "flex", gap: "0.4rem" }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStartEditEvent(e)}
                                                        style={{ background: "#fef3c7", border: "1px solid #fde68a", color: "#d97706", borderRadius: 6, padding: "0.4rem 0.7rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                                    >
                                                        <FaPenToSquare /> Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteEvent(e.id)}
                                                        style={{ background: "#fef2f2", border: "1px solid #fecdd3", color: "#dc2626", borderRadius: 6, padding: "0.4rem 0.7rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                                    >
                                                        <FaTrash /> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Modal: Create Research Paper */}
            {showPaperModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                    <div style={{ background: "#ffffff", borderRadius: 12, width: "100%", maxWidth: 540, padding: "1.8rem", position: "relative" }}>
                        <button style={{ position: "absolute", top: "1rem", right: "1rem", border: "none", background: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }} onClick={() => setShowPaperModal(false)}>
                            <FaX />
                        </button>
                        <h3 style={{ margin: "0 0 1.2rem 0", color: "#0f172a" }}>{editingPaperId ? "Edit Research / Innovation Post" : "Publish Research Paper / Patent"}</h3>
                        <form onSubmit={handleSavePaper}>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Paper Title</label>
                                <input type="text" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={paperForm.title} onChange={(e) => setPaperForm({ ...paperForm, title: e.target.value })} required />
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Journal / Conference Name</label>
                                <input type="text" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="IEEE Trans / Springer / ACM" value={paperForm.journal} onChange={(e) => setPaperForm({ ...paperForm, journal: e.target.value })} />
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                                <div>
                                    <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Category</label>
                                    <select style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={paperForm.category} onChange={(e) => setPaperForm({ ...paperForm, category: e.target.value })}>
                                        <option value="INNOVATION">INNOVATION</option>
                                        <option value="RESEARCH">RESEARCH PAPER</option>
                                        <option value="MSME">MSME / INDUSTRY</option>
                                        <option value="PUBLICATION">PUBLICATION</option>
                                        <option value="CONSULTANCY">CONSULTANCY</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Required Team Members</label>
                                    <input type="number" min="1" max="20" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={paperForm.requiredMembersCount} onChange={(e) => setPaperForm({ ...paperForm, requiredMembersCount: parseInt(e.target.value) || 1 })} />
                                </div>
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Collaboration Mode</label>
                                <select style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={paperForm.allowJoinRequests ? "true" : "false"} onChange={(e) => setPaperForm({ ...paperForm, allowJoinRequests: e.target.value === "true" })}>
                                    <option value="true">✅ Open for Team Collaboration Requests</option>
                                    <option value="false">🔒 Display Only (No Collaboration Requests)</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Abstract</label>
                                <textarea rows={4} style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="Summary of research findings and methodology..." value={paperForm.abstractText} onChange={(e) => setPaperForm({ ...paperForm, abstractText: e.target.value })} />
                            </div>
                            <div style={{ marginBottom: "1.2rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Paper URL / Document Link</label>
                                <input type="url" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="https://doi.org/..." value={paperForm.paperUrl} onChange={(e) => setPaperForm({ ...paperForm, paperUrl: e.target.value })} />
                            </div>
                            <button type="submit" style={{ width: "100%", height: 44, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                                Publish Research Paper
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Create Event */}
            {showEventModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                    <div style={{ background: "#ffffff", borderRadius: 12, width: "100%", maxWidth: 540, padding: "1.8rem", position: "relative" }}>
                        <button style={{ position: "absolute", top: "1rem", right: "1rem", border: "none", background: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }} onClick={() => setShowEventModal(false)}>
                            <FaX />
                        </button>
                        <h3 style={{ margin: "0 0 1.2rem 0", color: "#0f172a" }}>{editingEventId ? "Edit Event / Hackathon" : "Announce Event / Hackathon"}</h3>
                        <form onSubmit={handleSaveEvent}>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Event Title</label>
                                <input type="text" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} required />
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Event Type</label>
                                <select style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={eventForm.eventType} onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })}>
                                    <option value="HACKATHON">HACKATHON</option>
                                    <option value="WORKSHOP">WORKSHOP</option>
                                    <option value="WEBINAR">WEBINAR</option>
                                    <option value="EXPO">INNOVATION EXPO</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Event Date</label>
                                <input type="date" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={eventForm.eventDate} onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })} />
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Organizer Name</label>
                                <input type="text" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="e.g. Department of CSE / Client Inc" value={eventForm.organizer} onChange={(e) => setEventForm({ ...eventForm, organizer: e.target.value })} />
                            </div>
                            <div style={{ marginBottom: "1.2rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Event Description</label>
                                <textarea rows={3} style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="Event tracks, problem statements, and registration guidelines..." value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} />
                            </div>
                            <button type="submit" style={{ width: "100%", height: 44, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                                Announce Event
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Request Research Collaboration */}
            {collabModalPaper && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                    <div style={{ background: "#ffffff", borderRadius: 12, width: "100%", maxWidth: 500, padding: "1.8rem", position: "relative" }}>
                        <button style={{ position: "absolute", top: "1rem", right: "1rem", border: "none", background: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }} onClick={() => setCollabModalPaper(null)}>
                            <FaX />
                        </button>
                        <h3 style={{ margin: "0 0 0.5rem 0", color: "#0f172a" }}>Request Research Collaboration</h3>
                        <p style={{ margin: "0 0 1.2rem 0", color: "#64748b", fontSize: "0.88rem" }}>Paper: <strong>{collabModalPaper.title}</strong></p>
                        <form onSubmit={handleSubmitCollabRequest}>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Proposed Role</label>
                                <input type="text" style={{ width: "100%", height: 42, padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} value={collabForm.proposedRole} onChange={(e) => setCollabForm({ ...collabForm, proposedRole: e.target.value })} required />
                            </div>
                            <div style={{ marginBottom: "1.2rem" }}>
                                <label style={{ display: "block", marginBottom: "0.3rem", fontWeight: 700, fontSize: "0.88rem" }}>Cover Note / Research Background</label>
                                <textarea rows={4} style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 6 }} placeholder="Briefly describe your research background and how you can contribute to this publication..." value={collabForm.coverNote} onChange={(e) => setCollabForm({ ...collabForm, coverNote: e.target.value })} />
                            </div>
                            <button type="submit" style={{ width: "100%", height: 44, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                                Send Collaboration Request
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
