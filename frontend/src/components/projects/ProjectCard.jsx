import { useState } from "react";
import { Link } from "react-router-dom";
import { FaHandshake, FaLock, FaBuildingColumns, FaUserTie, FaClock, FaHeart, FaCheck, FaCheckDouble, FaFileLines, FaFileCode, FaBriefcase, FaCoins, FaUser, FaAward, FaUnlock, FaTag, FaDiagramProject } from "react-icons/fa6";
import "./ProjectCard.css";

const is24hExpired = (timestamp) => {
    if (!timestamp) return false;
    const appliedTime = new Date(timestamp).getTime();
    const now = Date.now();
    return (now - appliedTime) > 86400000;
};

const getRemainingHours = (timestamp) => {
    if (!timestamp) return 24;
    const appliedTime = new Date(timestamp).getTime();
    const elapsedMs = Date.now() - appliedTime;
    const remainingMs = 86400000 - elapsedMs;
    return Math.max(1, Math.ceil(remainingMs / (1000 * 60 * 60)));
};

export default function ProjectCard({
    project,
    joinStatus,
    accessStatus,
    onJoinRequest = () => {},
    onAccessRequest = () => {},
    canManage = false,
    canDelete = false,
    onEdit = () => {},
    onDelete = () => {},
    onLike = () => {},
    isTaggedContributor = false,
    onVerifyTag = () => {}
}) {
    const skills = project.requiredSkills ? project.requiredSkills.split(",").map((s) => s.trim()) : [];

    const currentUserId = String(localStorage.getItem("userId") || "");
    const currentLoginId = String(localStorage.getItem("userLoginId") || "");
    const currentDomainId = String(localStorage.getItem("userDomainId") || "");
    const currentEmail = String(localStorage.getItem("userEmail") || "");
    const currentEmailPrefix = currentEmail.includes("@") ? currentEmail.split("@")[0] : currentEmail;
    const currentUserRole = String(localStorage.getItem("userRole") || "STUDENT").toUpperCase();

    // Parse Join Status
    const jStatus = typeof joinStatus === "object" ? joinStatus?.status : joinStatus;
    const jTime = typeof joinStatus === "object" ? joinStatus?.appliedAt : null;
    const jExpired = jStatus === "PENDING" && is24hExpired(jTime);

    // Parse Access Status
    const aStatus = typeof accessStatus === "object" ? accessStatus?.status : accessStatus;
    const aTime = typeof accessStatus === "object" ? accessStatus?.requestedAt : null;
    const aExpired = aStatus === "PENDING" && is24hExpired(aTime);

    const loggedInUser = (
        localStorage.getItem("username") ||
        localStorage.getItem("userLoginId") ||
        localStorage.getItem("userDomainId") ||
        localStorage.getItem("departmentId") ||
        localStorage.getItem("userId") ||
        ""
    ).toLowerCase().trim();

    const creatorId = String(project.createdByUserId || project.createdBy || "").toLowerCase().trim();
    const creatorRole = String(project.createdByUserRole || project.postedByRole || "").toUpperCase().trim();

    const isOwner = Boolean(
        (loggedInUser && creatorId && (loggedInUser === creatorId || creatorId.includes(loggedInUser) || loggedInUser.includes(creatorId))) ||
        (currentEmailPrefix && creatorId && (currentEmailPrefix === creatorId || creatorId.includes(currentEmailPrefix))) ||
        (currentUserRole === creatorRole && loggedInUser === creatorId)
    );

    // Confidentiality Check for Cloudinary Files & Codebase
    const isPublic = !project.isPrivate;
    const isApprovedMember = jStatus === "ACCEPTED" || aStatus === "APPROVED";
    const canViewFiles = isOwner || isPublic || isApprovedMember || isTaggedContributor || canManage;

    return (
        <div className="project-card-container" id={`project-card-${project.id}`}>
            <div>
                <div className="project-card-top">
                    <div>
                        <h3 className="project-card-title">{project.title}</h3>
                        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.25rem" }}>
                            <span style={{ fontSize: "0.82rem", color: "#d90429", fontWeight: 800 }}>
                                {project.category}
                            </span>
                            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>|</span>
                            <span style={{ fontSize: "0.82rem", color: "#475569" }}>
                                Posted by: <Link to={`/profile/${(project.createdByUserRole || "STUDENT").toLowerCase()}/${project.createdByUserId || project.createdBy}`} style={{ color: "#111111", fontWeight: 800, textDecoration: "underline" }}>
                                    <FaUser style={{ marginRight: 3, fontSize: "0.75rem", color: "#d90429" }} />{project.createdBy || "Author"} ({project.createdByUserRole || "Member"})
                                </Link>
                            </span>
                        </div>
                    </div>
                    <div className="project-card-badges">
                        {isOwner && (
                            <span style={{ background: "#ecfdf5", color: "#047857", padding: "0.25rem 0.6rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: "1.5px solid #a7f3d0" }}>
                                Project Owner
                            </span>
                        )}
                        {isTaggedContributor && (
                            <span style={{ background: "#fef3c7", color: "#b45309", padding: "0.25rem 0.6rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: "1.5px solid #fde68a" }}>
                                <FaTag style={{ marginRight: 3 }} /> Tagged Contributor (Special Access)
                            </span>
                        )}
                        {project.collaborationType && (
                            <span style={{ background: "#f1f5f9", color: "#334155", padding: "0.25rem 0.65rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: "1.5px solid #cbd5e1" }}>
                                <FaDiagramProject style={{ marginRight: 4, color: "#d90429" }} /> {project.collaborationType}
                            </span>
                        )}
                        <span style={{ background: isPublic ? "#f0fdf4" : "#fef2f2", color: isPublic ? "#166534" : "#991b1b", padding: "0.25rem 0.6rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: `1.5px solid ${isPublic ? '#bbf7d0' : '#fecdd3'}` }}>
                            {isPublic ? <><FaUnlock style={{ marginRight: 3 }} /> Public</> : <><FaLock style={{ marginRight: 3 }} /> Private</>}
                        </span>
                        {project.isPaid && (
                            <span style={{ background: "#ecfdf5", color: "#047857", padding: "0.25rem 0.6rem", borderRadius: 12, fontSize: "0.75rem", fontWeight: 800, border: "1.5px solid #a7f3d0" }}>
                                <FaCoins style={{ marginRight: 3 }} /> Paid ({project.stipendAmount || "Stipend Included"})
                            </span>
                        )}
                    </div>
                </div>

                <p className="project-card-desc">{project.description}</p>

                {/* Cloudinary File Attachments & Links (PROTECTED ACCESS CONTROL) */}
                {(project.projectDocumentPath || project.archivedCodeZipPath || project.repositoryLink) && (
                    <div style={{ margin: "0.8rem 0" }}>
                        {canViewFiles ? (
                            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                                {project.repositoryLink && (
                                    <a
                                        href={project.repositoryLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", background: "#f8fafc", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: "0.85rem", fontWeight: 800, color: "#111111", textDecoration: "none" }}
                                    >
                                        <FaFileCode style={{ color: "#d90429" }} /> GitHub Repository
                                    </a>
                                )}

                                {project.projectDocumentPath && (
                                    <a
                                        href={project.projectDocumentPath}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        download
                                        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", background: "#f8fafc", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: "0.85rem", fontWeight: 800, color: "#111111", textDecoration: "none" }}
                                    >
                                        <FaFileLines style={{ color: "#d90429" }} /> Download Documentation
                                    </a>
                                )}

                                {project.archivedCodeZipPath && (
                                    <a
                                        href={project.archivedCodeZipPath}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        download
                                        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 8, fontSize: "0.85rem", fontWeight: 800, color: "#166534", textDecoration: "none" }}
                                    >
                                        <FaFileCode style={{ color: "#166534" }} /> Download Code Zip
                                    </a>
                                )}
                            </div>
                        ) : (
                            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 0.85rem", background: "#fafafa", border: "1.5px solid #e3e3e3", borderRadius: 8, fontSize: "0.82rem", color: "#475569", fontWeight: 600 }}>
                                <FaLock style={{ color: "#d90429" }} /> <strong>Private Project:</strong> Codebase and documents locked. Send an access request to view full files.
                            </div>
                        )}
                    </div>
                )}

                {skills.length > 0 && (
                    <div className="project-skills-flex">
                        {skills.map((skill, index) => (
                            <span key={index} className="skill-pill">
                                {skill}
                            </span>
                        ))}
                    </div>
                )}


            </div>

            <div style={{ marginTop: "1rem" }}>
                {isOwner ? (
                    <div style={{ padding: "0.6rem 1rem", background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 8, color: "#166534", fontWeight: 700, fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaCheckDouble style={{ fontSize: "1.1rem" }} /> You are the Owner of this project. View incoming requests in Notifications.
                    </div>
                ) : isTaggedContributor ? (
                    <div style={{ padding: "0.66rem 1rem", background: "#fffbeb", border: "1.5px solid #fde68a", borderRadius: 8, color: "#b45309", fontWeight: 700, fontSize: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div><FaTag style={{ marginRight: 5 }} /> You are tagged as a contributor on this project!</div>
                        {onVerifyTag && (
                            <button type="button" onClick={() => onVerifyTag(project.id)} style={{ background: "#d90429", color: "#fff", border: "none", borderRadius: 6, padding: "0.4rem 0.8rem", fontWeight: 800, fontSize: "0.78rem", cursor: "pointer" }}>
                                Verify & Claim Badge
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="project-actions-grid">
                        {/* Skill Request Teammate Collaboration Flow */}
                        {project.category === "Skill-Request Posts" && (
                            (jStatus === "PENDING" && !jExpired) ? (
                                <button className="action-btn-join requested" disabled style={{ background: "#fffbeb", color: "#d97706", border: "1.5px solid #fde68a" }}>
                                    <FaClock /> Collaboration Request Pending ({getRemainingHours(jTime)}h left)
                                </button>
                            ) : jStatus === "REJECTED" && !jExpired ? (
                                <button className="action-btn-join" onClick={() => onJoinRequest(project)} style={{ background: "#fef2f2", color: "#dc2626", border: "1.5px solid #fecdd3" }}>
                                    <FaHandshake /> Request Declined — Re-Apply with Message
                                </button>
                            ) : (
                                <button className="action-btn-join" onClick={() => onJoinRequest(project)}>
                                    <FaHandshake /> {jExpired ? "Re-send Teammate Request (Expired)" : "Send Teammate Request"}
                                </button>
                            )
                        )}

                        {/* Private Project Codebase Access Request Flow */}
                        {project.isPrivate && (
                            aStatus === "APPROVED" ? (
                                <button className="action-btn-access granted" disabled style={{ background: "#ecfdf5", color: "#047857", border: "1.5px solid #a7f3d0", fontWeight: 800 }}>
                                    <FaCheck /> Special Codebase Access Granted
                                </button>
                            ) : (aStatus === "PENDING" && !aExpired) ? (
                                <button className="action-btn-access requested" disabled style={{ background: "#fffbeb", color: "#d97706", border: "1.5px solid #fde68a" }}>
                                    <FaClock /> Access Request Pending ({getRemainingHours(aTime)}h left)
                                </button>
                            ) : aStatus === "REJECTED" && !aExpired ? (
                                <button className="action-btn-access" onClick={() => onAccessRequest(project)} style={{ background: "#fef2f2", color: "#dc2626", border: "1.5px solid #fecdd3" }}>
                                    <FaLock /> Access Declined — Re-send Request with Reason
                                </button>
                            ) : (
                                <button className="action-btn-access" onClick={() => onAccessRequest(project)}>
                                    <FaLock /> {aExpired ? "Re-send Access Request (Expired)" : "Send Access Request"}
                                </button>
                            )
                        )}
                    </div>
                )}

                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginTop: "0.85rem" }}>

                    <div style={{ display: "flex", gap: "0.4rem" }}>
                        {canManage && (
                            <button
                                style={{ padding: "0.4rem 0.8rem", borderRadius: 6, background: "#fafafa", border: "1.5px solid #e3e3e3", color: "#111111", cursor: "pointer", fontWeight: 700 }}
                                onClick={() => onEdit(project)}
                            >
                                Edit
                            </button>
                        )}
                        {canDelete && (
                            <button
                                style={{ padding: "0.4rem 0.8rem", borderRadius: 6, background: "#fef2f2", border: "1.5px solid #fecdd3", color: "#d90429", cursor: "pointer", fontWeight: 700 }}
                                onClick={() => onDelete(project.id)}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
