import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getJoinRequests,
    reviewJoinRequest,
    getAccessRequests,
    reviewAccessRequest,
    getUserJoinRequests,
    getWorkRequestApplications,
    getMyWorkRequestApplications,
    reviewWorkRequestApplication
} from "../api/collaborationApi";
import { getProjects } from "../api/projectApi";
import apiClient from "../api/apiClient";
import {
    FaBell,
    FaCheck,
    FaXmark,
    FaUserGroup,
    FaEye,
    FaCircleCheck,
    FaCircleXmark,
    FaHandshake,
    FaArrowRight,
    FaX
} from "react-icons/fa6";
import "./SimplePage.css";

export default function Notifications() {
    // Incoming requests for items owned by current user
    const [incomingJoin, setIncomingJoin] = useState([]);
    const [incomingAccess, setIncomingAccess] = useState([]);
    const [incomingCollab, setIncomingCollab] = useState([]);

    // Decision status notifications for requests submitted by current user
    const [myJoinReqs, setMyJoinReqs] = useState([]);
    const [myAccessReqs, setMyAccessReqs] = useState([]);
    const [myCollabReqs, setMyCollabReqs] = useState([]);
    const [myWorkApps, setMyWorkApps] = useState([]);       // teammate applications I sent

    // Incoming work request teammate applications to MY posted work requests
    const [incomingWorkApps, setIncomingWorkApps] = useState([]);

    // Local dismissal state (persisted per user in localStorage)
    const [dismissedIds, setDismissedIds] = useState([]);

    const [loading, setLoading] = useState(true);

    const userId = String(localStorage.getItem("userId") || "");
    const userRole = (localStorage.getItem("userRole") || "").toUpperCase();
    const userName = String(localStorage.getItem("userName") || "");
    const userEmail = String(localStorage.getItem("userEmail") || "");
    const userDomainId = String(localStorage.getItem("userDomainId") || userId);

    const storageDismissKey = `dismissedNotifs_${userId}_${userRole}`;

    // Load dismissed notifications from localStorage
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageDismissKey) || "[]");
            setDismissedIds(saved);
        } catch {
            setDismissedIds([]);
        }
    }, [userId, userRole]);

    const dismissNotification = (uniqueKey) => {
        const updated = [...dismissedIds, uniqueKey];
        setDismissedIds(updated);
        try {
            localStorage.setItem(storageDismissKey, JSON.stringify(updated));
        } catch (e) {
            console.error(e);
        }
    };

    const isMyProject = (p) => {
        if (!p) return false;

        // Admin and College roles see all project notifications across campus
        if (userRole === "ADMIN" || userRole === "COLLEGE") return true;

        const cid = String(p.createdByUserId || p.userId || "");
        const cAuthor = String(p.createdBy || p.authorName || p.authorId || "").toUpperCase();
        const postedRole = String(p.postedByRole || p.createdByUserRole || "").toUpperCase();

        // Extract department ID safely from p.department object OR p.departmentId property
        const pDeptObj = p.department;
        const deptId = String(
            (pDeptObj && (pDeptObj.departmentId || pDeptObj.id || pDeptObj.code || pDeptObj.name)) ||
            p.departmentId || p.deptId || ""
        );
        const deptName = String(pDeptObj?.name || "");

        // Extract faculty mentor ID safely from p.facultyMentor object OR p.facultyMentorId property
        const pMentorObj = p.facultyMentor;
        const mentorId = String(
            (pMentorObj && (pMentorObj.id || pMentorObj.email || pMentorObj.facultyId)) ||
            p.facultyMentorId || ""
        );

        // Department role match check
        if (userRole === "DEPARTMENT") {
            if (deptId && (deptId === userDomainId || deptId === userId)) return true;
            if (deptName && (deptName === userName || deptName === userDomainId)) return true;
            if (postedRole === "DEPARTMENT") return true;
            if (cAuthor === "DEPARTMENT") return true;
        }

        // Faculty role match check
        if (userRole === "FACULTY") {
            if (mentorId && (mentorId === userDomainId || mentorId === userId || mentorId === userEmail)) return true;
            if (postedRole === "FACULTY" && (cid === userId || cid === userDomainId)) return true;
        }

        // Direct user ownership check
        return (
            cid === userId ||
            cid === userDomainId ||
            cid === userEmail ||
            cAuthor === userDomainId.toUpperCase() ||
            cAuthor === userName.toUpperCase() ||
            cAuthor === userEmail.toUpperCase()
        );
    };

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const projectsRes = await getProjects();
            const allProjects = projectsRes.data || [];

            // Project map supporting String and Number keys
            const projectMap = {};
            allProjects.forEach((p) => {
                if (p.id != null) {
                    projectMap[String(p.id)] = p.title;
                    projectMap[Number(p.id)] = p.title;
                }
            });

            const myProjects = allProjects.filter(isMyProject);

            // 1. Fetch incoming Join & Access requests for projects I manage/created
            let inJoin = [];
            let inAccess = [];

            for (let proj of myProjects) {
                try {
                    const joinRes = await getJoinRequests(proj.id);
                    const joinReqs = (joinRes.data || []).map((r) => ({
                        ...r,
                        projectTitle: proj.title || projectMap[r.projectId] || `Project #${proj.id}`,
                        projectId: proj.id,
                        uniqueKey: `in-join-${r.id}`
                    }));
                    inJoin = [...inJoin, ...joinReqs];
                } catch { /* ignore */ }

                try {
                    const accessRes = await getAccessRequests(proj.id);
                    const accessReqs = (accessRes.data || []).map((r) => ({
                        ...r,
                        projectTitle: proj.title || projectMap[r.projectId] || `Project #${proj.id}`,
                        projectId: proj.id,
                        uniqueKey: `in-access-${r.id}`
                    }));
                    inAccess = [...inAccess, ...accessReqs];
                } catch { /* ignore */ }
            }

            setIncomingJoin(inJoin);
            setIncomingAccess(inAccess);

            // 2. Fetch incoming Research Collaboration requests for papers I authored
            try {
                const papersRes = await apiClient.get("/api/research/papers");
                const allPapers = papersRes.data || [];

                // Build a paper map for title lookups in "my sent requests" section
                const paperMap = {};
                allPapers.forEach((p) => { if (p.id) paperMap[String(p.id)] = p.title; });

                const myPapers = allPapers.filter((p) => {
                    const aid = String(p.authorId || "");
                    return aid === userDomainId || aid === userId ||
                        aid.toLowerCase() === userDomainId.toLowerCase() ||
                        aid.toLowerCase() === userId.toLowerCase();
                });

                let inCollab = [];
                for (let paper of myPapers) {
                    try {
                        const cRes = await apiClient.get(`/api/research/papers/${paper.id}/collaboration-requests`);
                        const cReqs = (cRes.data || []).map((r) => ({
                            ...r,
                            paperTitle: paper.title,
                            paperId: paper.id,
                            uniqueKey: `in-collab-${r.id}`
                        }));
                        inCollab = [...inCollab, ...cReqs];
                    } catch { /* ignore */ }
                }
                setIncomingCollab(inCollab);

                // Stash paperMap for use below
                window.__notifPaperMap = paperMap;
            } catch { /* ignore */ }

            // 3. Fetch status of Join Requests submitted BY ME
            try {
                const myJoinRes = await getUserJoinRequests(userId, userRole);

                const mappedMyJoin = (myJoinRes.data || []).map((r) => {
                    const pTitle = projectMap[r.projectId] || projectMap[String(r.projectId)] || (r.projectId ? `Project #${r.projectId}` : "Innovation Project");
                    return {
                        ...r,
                        projectTitle: pTitle,
                        uniqueKey: `my-join-${r.id}`
                    };
                });
                setMyJoinReqs(mappedMyJoin);
            } catch { /* ignore */ }

            // 4. Fetch status of Access Requests submitted BY ME
            try {
                const { getUserAccessRequests } = await import("../api/collaborationApi");
                // Use userDomainId (business string ID) as that's what the backend stores in requester_id_str
                const accessId = userDomainId || userId;
                const myAccessRes = await getUserAccessRequests(accessId, userRole);

                const mappedMyAccess = (myAccessRes.data || []).map((r) => {
                    const pId = r.project ? r.project.id : r.projectId;
                    const pTitle = r.project ? r.project.title : (projectMap[pId] || `Project #${pId}`);
                    return {
                        ...r,
                        projectId: pId,
                        projectTitle: pTitle,
                        uniqueKey: `my-access-${r.id}`
                    };
                });
                setMyAccessReqs(mappedMyAccess);
            } catch { /* ignore */ }

            // 5. Fetch status of Research Collaboration Requests submitted BY ME
            try {
                // Use both userDomainId and userId to find requests I submitted
                const collabId = userDomainId || userId;
                const myCollabRes = await apiClient.get(`/api/research/papers/user-collaboration-requests?applicantId=${encodeURIComponent(collabId)}&applicantRole=${userRole}`);
                const paperMap = window.__notifPaperMap || {};
                const mappedMyCollab = (myCollabRes.data || []).map((r) => ({
                    ...r,
                    paperTitle: r.paperTitle || paperMap[String(r.paperId)] || `Research Post #${r.paperId}`,
                    uniqueKey: `my-collab-${r.id}`
                }));
                setMyCollabReqs(mappedMyCollab);
            } catch { /* ignore */ }

            // 6. Fetch incoming teammate applications to MY work request posts
            try {
                const wrRes = await apiClient.get("/api/projects/requests");
                const allWorkReqs = wrRes.data || [];
                // Filter work requests I posted
                const myWorkReqs = allWorkReqs.filter((wr) => {
                    const wid = String(wr.createdByUserId || wr.createdBy || "").toLowerCase();
                    const domainLower = userDomainId.toLowerCase();
                    const userIdLower = userId.toLowerCase();
                    return wid === domainLower || wid === userIdLower ||
                        wid.includes(domainLower) || domainLower.includes(wid);
                });
                let inApps = [];
                for (let wr of myWorkReqs) {
                    try {
                        const appsRes = await getWorkRequestApplications(wr.id);
                        const apps = (appsRes.data || []).map((a) => ({
                            ...a,
                            workRequestTitle: wr.title,
                            workRequestId: wr.id,
                            uniqueKey: `in-work-app-${a.id}`
                        }));
                        inApps = [...inApps, ...apps];
                    } catch { /* ignore */ }
                }
                setIncomingWorkApps(inApps);
            } catch { /* ignore */ }

            // 7. Fetch status of teammate applications submitted BY ME
            try {
                const myAppsId = userDomainId || userId;
                const myAppsRes = await getMyWorkRequestApplications(myAppsId, userRole);
                // Fetch work request titles for context
                let workReqTitles = {};
                try {
                    const allWRRes = await apiClient.get("/api/projects/requests");
                    (allWRRes.data || []).forEach((wr) => { if (wr.id) workReqTitles[wr.id] = wr.title; });
                } catch { /* ignore */ }
                const mappedMyApps = (myAppsRes.data || []).map((a) => ({
                    ...a,
                    workRequestTitle: workReqTitles[a.workRequestId] || `Work Request #${a.workRequestId}`,
                    uniqueKey: `my-work-app-${a.id}`
                }));
                setMyWorkApps(mappedMyApps);
            } catch { /* ignore */ }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const handleJoinDecision = async (requestId, accept) => {
        try {
            await reviewJoinRequest(requestId, accept);
            alert(accept ? "Teammate join request ACCEPTED!" : "Teammate join request REJECTED.");
            loadNotifications();
        } catch {
            alert("Unable to process decision.");
        }
    };

    const handleAccessDecision = async (requestId, approve) => {
        try {
            await reviewAccessRequest(requestId, approve);
            alert(approve ? "Codebase access request APPROVED!" : "Codebase access request DENIED.");
            loadNotifications();
        } catch {
            alert("Unable to process decision.");
        }
    };

    const handleCollabDecision = async (requestId, accept) => {
        try {
            await apiClient.put(`/api/research/papers/collaboration-requests/${requestId}?accept=${accept}`);
            alert(accept ? "Research collaboration request ACCEPTED!" : "Research collaboration request REJECTED.");
            loadNotifications();
        } catch {
            alert("Unable to process decision.");
        }
    };

    const handleWorkAppDecision = async (applicationId, accept) => {
        try {
            await reviewWorkRequestApplication(applicationId, accept);
            alert(accept ? "Teammate application ACCEPTED! 🎉" : "Teammate application REJECTED.");
            loadNotifications();
        } catch {
            alert("Unable to process decision.");
        }
    };

    const viewProfileLink = (requesterId, requesterRole) => {
        if (!requesterId || !requesterRole) return null;
        const role = String(requesterRole).toUpperCase();
        return (
            <Link
                to={`/p/${role}/${requesterId}`}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    fontSize: "0.82rem",
                    color: "#dc2626",
                    fontWeight: 700,
                    textDecoration: "none",
                    marginTop: "0.4rem"
                }}
            >
                <FaEye /> View Applicant Profile
            </Link>
        );
    };

    const viewProjectLink = (projectId) => {
        if (!projectId) return null;
        return (
            <Link
                to={`/projects?id=${projectId}`}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    fontSize: "0.82rem",
                    color: "#059669",
                    fontWeight: 700,
                    textDecoration: "none",
                    marginTop: "0.4rem",
                    marginLeft: "0.8rem"
                }}
            >
                Open Project Portal <FaArrowRight style={{ fontSize: "0.75rem" }} />
            </Link>
        );
    };

    // Filter out locally dismissed items
    const visibleIncomingJoin = incomingJoin.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleIncomingAccess = incomingAccess.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleIncomingCollab = incomingCollab.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleIncomingWorkApps = incomingWorkApps.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleMyJoin = myJoinReqs.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleMyAccess = myAccessReqs.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleMyCollab = myCollabReqs.filter(r => !dismissedIds.includes(r.uniqueKey));
    const visibleMyWorkApps = myWorkApps.filter(r => !dismissedIds.includes(r.uniqueKey));

    const totalVisible = visibleIncomingJoin.length + visibleIncomingAccess.length + visibleIncomingCollab.length + visibleIncomingWorkApps.length + visibleMyJoin.length + visibleMyAccess.length + visibleMyCollab.length + visibleMyWorkApps.length;
    const totalPendingIncoming = [...visibleIncomingJoin, ...visibleIncomingAccess, ...visibleIncomingCollab, ...visibleIncomingWorkApps].filter(r => r.status === "PENDING").length;

    return (
        <div className="simple-page">
            <div style={{ maxWidth: 880, margin: "2rem auto" }}>

                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "center", gap: "0.8rem",
                    marginBottom: "1.8rem"
                }}>
                    <div style={{
                        width: 50, height: 50, borderRadius: 12,
                        background: "#fef2f2", color: "#dc2626",
                        display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: "1.4rem"
                    }}>
                        <FaBell />
                    </div>
                    <div>
                        <h2 style={{ margin: 0, color: "#0f172a", fontSize: "1.45rem" }}>
                            Notification &amp; Decision Center
                        </h2>
                        <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
                            Manage incoming collaboration requests and track decision status updates.
                            {totalPendingIncoming > 0 && (
                                <span style={{
                                    marginLeft: "0.6rem",
                                    background: "#dc2626", color: "#fff",
                                    borderRadius: 999, padding: "0.15rem 0.6rem",
                                    fontSize: "0.78rem", fontWeight: 700
                                }}>
                                    {totalPendingIncoming} Action Required
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                        Loading notification alerts...
                    </div>
                ) : totalVisible === 0 ? (
                    <div style={{
                        padding: "3rem", textAlign: "center",
                        background: "#f8fafc", borderRadius: 12,
                        border: "1px dashed #cbd5e1"
                    }}>
                        <FaUserGroup style={{ fontSize: "2.5rem", color: "#94a3b8", marginBottom: "0.6rem" }} />
                        <h4 style={{ color: "#0f172a", margin: 0 }}>All Caught Up!</h4>
                        <p style={{ color: "#64748b", fontSize: "0.88rem", marginTop: "0.4rem" }}>
                            You have no active notifications or decision updates at this time.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.8rem" }}>

                        {/* SECTION 1: APPLICANT DECISION ALERTS (FOR CURRENT USER'S SUBMITTED REQUESTS) */}
                        {(visibleMyJoin.length > 0 || visibleMyAccess.length > 0 || visibleMyCollab.length > 0) && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #e2e8f0"
                                }}>
                                    My Application Status Updates
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                    {/* My Submitted Project Join Requests */}
                                    {visibleMyJoin.map((req) => {
                                        const isAccepted = req.status === "ACCEPTED";
                                        const isRejected = req.status === "REJECTED";
                                        return (
                                            <div
                                                key={req.uniqueKey}
                                                style={{
                                                    padding: "1.1rem 1.3rem",
                                                    borderRadius: 10,
                                                    border: `1px solid ${isAccepted ? "#a7f3d0" : isRejected ? "#fecdd3" : "#fde68a"}`,
                                                    background: isAccepted ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    gap: "1rem"
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: 1 }}>
                                                    {isAccepted ? (
                                                        <FaCircleCheck style={{ color: "#059669", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : isRejected ? (
                                                        <FaCircleXmark style={{ color: "#dc2626", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : (
                                                        <FaBell style={{ color: "#d97706", fontSize: "1.3rem", flexShrink: 0 }} />
                                                    )}
                                                    <div>
                                                        <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>
                                                            {isAccepted ? (
                                                                `🎉 Congratulations! Your request to join "${req.projectTitle}" was ACCEPTED!`
                                                            ) : isRejected ? (
                                                                `Sorry, your request to join "${req.projectTitle}" was REJECTED.`
                                                            ) : (
                                                                `Your request to join "${req.projectTitle}" is currently PENDING review.`
                                                            )}
                                                        </strong>
                                                        <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.84rem", color: "#475569" }}>
                                                            Proposed Role: <strong>{req.proposedRole}</strong>
                                                        </p>
                                                        {viewProjectLink(req.projectId)}
                                                    </div>
                                                </div>

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{
                                                        border: "none", background: "transparent",
                                                        color: "#64748b", cursor: "pointer",
                                                        fontSize: "1.1rem", padding: "0.3rem",
                                                        display: "flex", alignItems: "center"
                                                    }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {/* My Submitted Codebase Access Requests */}
                                    {visibleMyAccess.map((req) => {
                                        const isApproved = req.status === "APPROVED";
                                        const isRejected = req.status === "REJECTED";
                                        return (
                                            <div
                                                key={req.uniqueKey}
                                                style={{
                                                    padding: "1.1rem 1.3rem",
                                                    borderRadius: 10,
                                                    border: `1px solid ${isApproved ? "#a7f3d0" : isRejected ? "#fecdd3" : "#fde68a"}`,
                                                    background: isApproved ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    gap: "1rem"
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: 1 }}>
                                                    {isApproved ? (
                                                        <FaCircleCheck style={{ color: "#059669", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : isRejected ? (
                                                        <FaCircleXmark style={{ color: "#dc2626", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : (
                                                        <FaBell style={{ color: "#d97706", fontSize: "1.3rem", flexShrink: 0 }} />
                                                    )}
                                                    <div>
                                                        <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>
                                                            {isApproved ? (
                                                                `🎉 Access Granted! Codebase access for "${req.projectTitle}" was APPROVED!`
                                                            ) : isRejected ? (
                                                                `Sorry, codebase access for "${req.projectTitle}" was DENIED.`
                                                            ) : (
                                                                `Codebase access request for "${req.projectTitle}" is PENDING owner review.`
                                                            )}
                                                        </strong>
                                                        {req.reason && (
                                                            <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.84rem", color: "#475569" }}>
                                                                Reason: <em>"{req.reason}"</em>
                                                            </p>
                                                        )}
                                                        {viewProjectLink(req.projectId)}
                                                    </div>
                                                </div>

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{
                                                        border: "none", background: "transparent",
                                                        color: "#64748b", cursor: "pointer",
                                                        fontSize: "1.1rem", padding: "0.3rem",
                                                        display: "flex", alignItems: "center"
                                                    }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {/* My Submitted Research Collaboration Requests */}
                                    {visibleMyCollab.map((req) => {
                                        const isAccepted = req.status === "ACCEPTED";
                                        const isRejected = req.status === "REJECTED";
                                        return (
                                            <div
                                                key={req.uniqueKey}
                                                style={{
                                                    padding: "1.1rem 1.3rem",
                                                    borderRadius: 10,
                                                    border: `1px solid ${isAccepted ? "#a7f3d0" : isRejected ? "#fecdd3" : "#fde68a"}`,
                                                    background: isAccepted ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    gap: "1rem"
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: 1 }}>
                                                    {isAccepted ? (
                                                        <FaCircleCheck style={{ color: "#059669", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : isRejected ? (
                                                        <FaCircleXmark style={{ color: "#dc2626", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : (
                                                        <FaHandshake style={{ color: "#d97706", fontSize: "1.3rem", flexShrink: 0 }} />
                                                    )}
                                                    <div>
                                                        <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>
                                                            {isAccepted ? (
                                                                `🎉 Research Collaboration ACCEPTED! Your proposal for "${req.paperTitle || `Post #${req.paperId}`}" was approved.`
                                                            ) : isRejected ? (
                                                                `Sorry, your research collaboration request for "${req.paperTitle || `Post #${req.paperId}`}" was REJECTED.`
                                                            ) : (
                                                                `Research collaboration request for "${req.paperTitle || `Post #${req.paperId}`}" is PENDING author review.`
                                                            )}
                                                        </strong>
                                                        <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.84rem", color: "#475569" }}>
                                                            Proposed Role: <strong>{req.proposedRole}</strong>
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{
                                                        border: "none", background: "transparent",
                                                        color: "#64748b", cursor: "pointer",
                                                        fontSize: "1.1rem", padding: "0.3rem",
                                                        display: "flex", alignItems: "center"
                                                    }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* SECTION 2: INCOMING PROJECT TEAMMATE JOIN REQUESTS */}
                        {visibleIncomingJoin.length > 0 && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #fecdd3"
                                }}>
                                    Incoming Teammate Join Requests ({visibleIncomingJoin.length})
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                    {visibleIncomingJoin.map((req) => (
                                        <div
                                            key={req.uniqueKey}
                                            style={{
                                                padding: "1.2rem 1.4rem",
                                                borderRadius: 10,
                                                border: "1px solid #eaecf0",
                                                background: req.status === "PENDING" ? "#ffffff" : "#f8fafc",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "flex-start",
                                                flexWrap: "wrap",
                                                gap: "1rem",
                                                position: "relative"
                                            }}
                                        >
                                            <div style={{ flex: 1, minWidth: 220 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                                                    <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>
                                                        Project: {req.projectTitle}
                                                    </span>
                                                    <span style={{
                                                        padding: "0.2rem 0.6rem", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700,
                                                        background: req.status === "PENDING" ? "#fffbeb" : req.status === "ACCEPTED" ? "#ecfdf5" : "#fef2f2",
                                                        color: req.status === "PENDING" ? "#d97706" : req.status === "ACCEPTED" ? "#059669" : "#dc2626",
                                                        border: "1px solid " + (req.status === "PENDING" ? "#fde68a" : req.status === "ACCEPTED" ? "#a7f3d0" : "#fecdd3")
                                                    }}>
                                                        {req.status}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
                                                    <strong>{req.applicantRole} #{req.applicantId}</strong> requested role: <span style={{ color: "#dc2626", fontWeight: 700 }}>{req.proposedRole}</span>
                                                </p>
                                                {req.coverNote && (
                                                    <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.84rem", color: "#64748b", fontStyle: "italic" }}>
                                                        "{req.coverNote}"
                                                    </p>
                                                )}
                                                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", marginTop: "0.2rem" }}>
                                                    {viewProfileLink(req.applicantId, req.applicantRole)}
                                                    {viewProjectLink(req.projectId)}
                                                </div>
                                            </div>

                                            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                                {req.status === "PENDING" ? (
                                                    <div style={{ display: "flex", gap: "0.5rem" }}>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#059669", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleJoinDecision(req.id, true)}
                                                        >
                                                            <FaCheck /> Accept
                                                        </button>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#dc2626", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleJoinDecision(req.id, false)}
                                                        >
                                                            <FaXmark /> Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span style={{ fontSize: "0.83rem", color: "#64748b", fontWeight: 600 }}>Decision Processed</span>
                                                )}

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "1.1rem", padding: "0.3rem", display: "flex", alignItems: "center" }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SECTION 3: INCOMING PROJECT ACCESS REQUESTS */}
                        {visibleIncomingAccess.length > 0 && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #bfdbfe"
                                }}>
                                    Incoming Codebase / Document Access Requests ({visibleIncomingAccess.length})
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                    {visibleIncomingAccess.map((req) => (
                                        <div
                                            key={req.uniqueKey}
                                            style={{
                                                padding: "1.2rem 1.4rem",
                                                borderRadius: 10,
                                                border: "1px solid #eaecf0",
                                                background: req.status === "PENDING" ? "#ffffff" : "#f8fafc",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "flex-start",
                                                flexWrap: "wrap",
                                                gap: "1rem"
                                            }}
                                        >
                                            <div style={{ flex: 1, minWidth: 220 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                                                    <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>
                                                        Project: {req.projectTitle}
                                                    </span>
                                                    <span style={{
                                                        padding: "0.15rem 0.55rem", borderRadius: 4, fontSize: "0.72rem", fontWeight: 700,
                                                        background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe"
                                                    }}>
                                                        ACCESS
                                                    </span>
                                                    <span style={{
                                                        padding: "0.2rem 0.6rem", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700,
                                                        background: req.status === "PENDING" ? "#fffbeb" : req.status === "APPROVED" ? "#ecfdf5" : "#fef2f2",
                                                        color: req.status === "PENDING" ? "#d97706" : req.status === "APPROVED" ? "#059669" : "#dc2626",
                                                        border: "1px solid " + (req.status === "PENDING" ? "#fde68a" : req.status === "APPROVED" ? "#a7f3d0" : "#fecdd3")
                                                    }}>
                                                        {req.status}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
                                                    <strong>{req.requesterRole} — {req.requesterIdStr || req.requesterId}</strong> requested codebase access
                                                </p>
                                                {req.reason && (
                                                    <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.84rem", color: "#64748b", fontStyle: "italic" }}>
                                                        "{req.reason}"
                                                    </p>
                                                )}
                                                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", marginTop: "0.2rem" }}>
                                                    {viewProfileLink(req.requesterIdStr || req.requesterId, req.requesterRole)}
                                                    {viewProjectLink(req.projectId)}
                                                </div>
                                            </div>

                                            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                                {req.status === "PENDING" ? (
                                                    <div style={{ display: "flex", gap: "0.5rem" }}>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#059669", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleAccessDecision(req.id, true)}
                                                        >
                                                            <FaCheck /> Approve
                                                        </button>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#dc2626", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleAccessDecision(req.id, false)}
                                                        >
                                                            <FaXmark /> Deny
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span style={{ fontSize: "0.83rem", color: "#64748b", fontWeight: 600 }}>Decision Processed</span>
                                                )}

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "1.1rem", padding: "0.3rem", display: "flex", alignItems: "center" }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SECTION 4: INCOMING RESEARCH COLLABORATION REQUESTS */}
                        {visibleIncomingCollab.length > 0 && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #a7f3d0"
                                }}>
                                    Incoming Research Paper Collaboration Requests ({visibleIncomingCollab.length})
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                    {visibleIncomingCollab.map((req) => (
                                        <div
                                            key={req.uniqueKey}
                                            style={{
                                                padding: "1.2rem 1.4rem",
                                                borderRadius: 10,
                                                border: "1px solid #eaecf0",
                                                background: req.status === "PENDING" ? "#ffffff" : "#f8fafc",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "flex-start",
                                                flexWrap: "wrap",
                                                gap: "1rem"
                                            }}
                                        >
                                            <div style={{ flex: 1, minWidth: 220 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                                                    <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>
                                                        Paper: {req.paperTitle}
                                                    </span>
                                                    <span style={{
                                                        padding: "0.2rem 0.6rem", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700,
                                                        background: req.status === "PENDING" ? "#fffbeb" : req.status === "ACCEPTED" ? "#ecfdf5" : "#fef2f2",
                                                        color: req.status === "PENDING" ? "#d97706" : req.status === "ACCEPTED" ? "#059669" : "#dc2626",
                                                        border: "1px solid " + (req.status === "PENDING" ? "#fde68a" : req.status === "ACCEPTED" ? "#a7f3d0" : "#fecdd3")
                                                    }}>
                                                        {req.status}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
                                                    Applicant: <strong>{req.applicantName} ({req.applicantRole})</strong> — Proposed Role: <span style={{ color: "#dc2626", fontWeight: 700 }}>{req.proposedRole}</span>
                                                </p>
                                                {req.coverNote && (
                                                    <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.84rem", color: "#64748b", fontStyle: "italic" }}>
                                                        "{req.coverNote}"
                                                    </p>
                                                )}
                                                {viewProfileLink(req.applicantId, req.applicantRole)}
                                            </div>

                                            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                                {req.status === "PENDING" ? (
                                                    <div style={{ display: "flex", gap: "0.5rem" }}>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#059669", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleCollabDecision(req.id, true)}
                                                        >
                                                            <FaCheck /> Accept
                                                        </button>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#dc2626", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleCollabDecision(req.id, false)}
                                                        >
                                                            <FaXmark /> Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span style={{ fontSize: "0.83rem", color: "#64748b", fontWeight: 600 }}>Decision Processed</span>
                                                )}

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "1.1rem", padding: "0.3rem", display: "flex", alignItems: "center" }}
                                                    onClick={() => dismissNotification(req.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SECTION 5: INCOMING WORK REQUEST TEAMMATE APPLICATIONS (for post owners) */}
                        {visibleIncomingWorkApps.length > 0 && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #c7d2fe"
                                }}>
                                    Incoming Teammate Applications — Your Work Requests ({visibleIncomingWorkApps.length})
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                    {visibleIncomingWorkApps.map((app) => (
                                        <div
                                            key={app.uniqueKey}
                                            style={{
                                                padding: "1.2rem 1.4rem",
                                                borderRadius: 10,
                                                border: "1px solid #eaecf0",
                                                background: app.status === "PENDING" ? "#ffffff" : "#f8fafc",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "flex-start",
                                                flexWrap: "wrap",
                                                gap: "1rem"
                                            }}
                                        >
                                            <div style={{ flex: 1, minWidth: 220 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                                                    <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>
                                                        🤝 Post: {app.workRequestTitle}
                                                    </span>
                                                    <span style={{
                                                        padding: "0.2rem 0.6rem", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700,
                                                        background: app.status === "PENDING" ? "#fffbeb" : app.status === "ACCEPTED" ? "#ecfdf5" : "#fef2f2",
                                                        color: app.status === "PENDING" ? "#d97706" : app.status === "ACCEPTED" ? "#059669" : "#dc2626",
                                                        border: "1px solid " + (app.status === "PENDING" ? "#fde68a" : app.status === "ACCEPTED" ? "#a7f3d0" : "#fecdd3")
                                                    }}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
                                                    Applicant: <strong>{app.applicantName || app.applicantIdStr} ({app.applicantRole})</strong> — Proposed Role: <span style={{ color: "#dc2626", fontWeight: 700 }}>{app.proposedRole}</span>
                                                </p>
                                                {app.coverNote && (
                                                    <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.84rem", color: "#64748b", fontStyle: "italic" }}>
                                                        "{app.coverNote}"
                                                    </p>
                                                )}
                                                <p style={{ margin: "0.3rem 0 0 0", fontSize: "0.78rem", color: "#94a3b8" }}>
                                                    ⏱ Expires 24h after application
                                                </p>
                                                {viewProfileLink(app.applicantIdStr, app.applicantRole)}
                                            </div>

                                            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                                {app.status === "PENDING" ? (
                                                    <div style={{ display: "flex", gap: "0.5rem" }}>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#059669", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleWorkAppDecision(app.id, true)}
                                                        >
                                                            <FaCheck /> Accept
                                                        </button>
                                                        <button
                                                            type="button"
                                                            style={{ padding: "0.5rem 1rem", borderRadius: 7, background: "#dc2626", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem" }}
                                                            onClick={() => handleWorkAppDecision(app.id, false)}
                                                        >
                                                            <FaXmark /> Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span style={{ fontSize: "0.83rem", color: "#64748b", fontWeight: 600 }}>Decision Processed</span>
                                                )}

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "1.1rem", padding: "0.3rem", display: "flex", alignItems: "center" }}
                                                    onClick={() => dismissNotification(app.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SECTION 6: MY SENT TEAMMATE APPLICATIONS STATUS */}
                        {visibleMyWorkApps.length > 0 && (
                            <div>
                                <h3 style={{
                                    fontSize: "1.05rem", fontWeight: 700, color: "#0f172a",
                                    marginBottom: "0.9rem", paddingBottom: "0.4rem",
                                    borderBottom: "2px solid #e9d5ff"
                                }}>
                                    My Teammate Applications — Decision Status ({visibleMyWorkApps.length})
                                </h3>

                                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                                    {visibleMyWorkApps.map((app) => {
                                        const isAccepted = app.status === "ACCEPTED";
                                        const isRejected = app.status === "REJECTED";
                                        return (
                                            <div
                                                key={app.uniqueKey}
                                                style={{
                                                    padding: "1rem 1.3rem",
                                                    borderRadius: 10,
                                                    border: `1px solid ${isAccepted ? "#a7f3d0" : isRejected ? "#fecdd3" : "#fde68a"}`,
                                                    background: isAccepted ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    gap: "1rem"
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: 1 }}>
                                                    {isAccepted ? (
                                                        <FaCircleCheck style={{ color: "#059669", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : isRejected ? (
                                                        <FaCircleXmark style={{ color: "#dc2626", fontSize: "1.4rem", flexShrink: 0 }} />
                                                    ) : (
                                                        <FaHandshake style={{ color: "#d97706", fontSize: "1.3rem", flexShrink: 0 }} />
                                                    )}
                                                    <div>
                                                        <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>
                                                            {isAccepted ? (
                                                                `🎉 Teammate Request ACCEPTED for "${app.workRequestTitle}"!`
                                                            ) : isRejected ? (
                                                                `Your teammate request for "${app.workRequestTitle}" was REJECTED.`
                                                            ) : (
                                                                `Teammate request for "${app.workRequestTitle}" is PENDING — awaiting owner review (expires 24h).`
                                                            )}
                                                        </strong>
                                                        <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.84rem", color: "#475569" }}>
                                                            Proposed Role: <strong>{app.proposedRole}</strong>
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Dismiss "X" Button */}
                                                <button
                                                    type="button"
                                                    title="Dismiss notification"
                                                    style={{
                                                        border: "none", background: "transparent",
                                                        color: "#64748b", cursor: "pointer",
                                                        fontSize: "1.1rem", padding: "0.3rem",
                                                        display: "flex", alignItems: "center"
                                                    }}
                                                    onClick={() => dismissNotification(app.uniqueKey)}
                                                >
                                                    <FaX />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
}
