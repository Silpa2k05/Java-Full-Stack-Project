import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createPost, updatePost, deletePost, getAllPosts, likePost, toggleSavePost, addComment, updateComment, deleteComment, getComments } from "../api/socialApi";
import MoodReel from "../components/feed/MoodReel";
import { FaHeart, FaComment, FaPaperPlane, FaRocket, FaCode, FaLightbulb, FaGraduationCap, FaTrophy, FaPaperclip, FaTrash, FaPenToSquare, FaClock, FaFileLines, FaVideo, FaXmark, FaBookmark, FaRegBookmark } from "react-icons/fa6";
import apiClient from "../api/apiClient";
import "./SocialFeed.css";

const STATUS_TAGS = [
    { label: "Building", icon: <FaRocket /> },
    { label: "Coding", icon: <FaCode /> },
    { label: "Ideating", icon: <FaLightbulb /> },
    { label: "Researching", icon: <FaGraduationCap /> },
    { label: "Achieved", icon: <FaTrophy /> }
];

export default function SocialFeed() {
    const [posts, setPosts] = useState([]);
    const [content, setContent] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [loading, setLoading] = useState(true);
    const [activeCommentPostId, setActiveCommentPostId] = useState(null);
    const [commentsMap, setCommentsMap] = useState({});
    const [commentText, setCommentText] = useState("");

    // Cloudinary Attachment state
    const [mediaUrl, setMediaUrl] = useState("");
    const [mediaType, setMediaType] = useState("");
    const [uploading, setUploading] = useState(false);

    // Edit Post Modal state
    const [editingPost, setEditingPost] = useState(null);
    const [editContent, setEditContent] = useState("");
    const [editTag, setEditTag] = useState("");
    const [editMediaUrl, setEditMediaUrl] = useState("");
    const [editMediaType, setEditMediaType] = useState("");

    const userId = localStorage.getItem("userId") || 1;
    const userRole = (localStorage.getItem("userRole") || "STUDENT").toUpperCase();
    const userName = localStorage.getItem("userName") || "Student Innovator";
    const userNickname = localStorage.getItem("userNickname") || "@innovator";

    const canManagePost = (post) => {
        if (!post) return false;
        const pRole = (post.authorRole || "STUDENT").toUpperCase();
        const pId = String(post.authorId);

        // Creator can always manage their own post
        if (pId === String(userId) && pRole === userRole) return true;

        // ADMIN / COLLEGE can manage all posts
        if (userRole === "ADMIN" || userRole === "COLLEGE") return true;

        // DEPARTMENT can manage Student, Faculty, and Department posts
        if (userRole === "DEPARTMENT" && (pRole === "STUDENT" || pRole === "FACULTY" || pRole === "DEPARTMENT")) return true;

        // FACULTY can manage Student posts
        if (userRole === "FACULTY" && pRole === "STUDENT") return true;

        // Student CANNOT manage anyone else's post!
        return false;
    };

    const loadFeed = async () => {
        setLoading(true);
        try {
            const res = await getAllPosts();
            setPosts(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFeed();
    }, []);

    const handleFileUpload = async (e, isEdit = false) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "posts");

        setUploading(true);
        try {
            const res = await apiClient.post("/api/storage/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            if (isEdit) {
                setEditMediaUrl(res.data.url);
                setEditMediaType(res.data.resourceType || "image");
            } else {
                setMediaUrl(res.data.url);
                setMediaType(res.data.resourceType || "image");
            }
            alert("File attached successfully via Cloudinary!");
        } catch (err) {
            console.error(err);
            alert("Failed to upload file to Cloudinary.");
        } finally {
            setUploading(false);
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!content.trim() && !mediaUrl) return;

        const payload = {
            authorId: String(userId),
            authorRole: userRole,
            authorName: userName,
            authorNickname: userNickname,
            content,
            postType: selectedTag ? selectedTag.toUpperCase() : "STATUS",
            moodEmoji: selectedTag,
            mediaUrl,
            mediaType
        };

        try {
            await createPost(payload);
            setContent("");
            setSelectedTag("");
            setMediaUrl("");
            setMediaType("");
            loadFeed();
        } catch (err) {
            console.error(err);
        }
    };

    const openEditModal = (post) => {
        setEditingPost(post);
        setEditContent(post.content || "");
        setEditTag(post.moodEmoji || "");
        setEditMediaUrl(post.mediaUrl || "");
        setEditMediaType(post.mediaType || "");
    };

    const handleUpdatePost = async (e) => {
        e.preventDefault();
        if (!editingPost) return;

        const payload = {
            requesterId: String(userId),
            requesterRole: userRole,
            content: editContent,
            postType: editTag ? editTag.toUpperCase() : "STATUS",
            moodEmoji: editTag,
            mediaUrl: editMediaUrl,
            mediaType: editMediaType
        };

        try {
            await updatePost(editingPost.id, payload);
            setEditingPost(null);
            loadFeed();
            alert("Post updated successfully!");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update post.");
        }
    };

    const handleDeletePost = async (postId) => {
        if (!window.confirm("Are you sure you want to delete this post and its Cloudinary media?")) return;
        try {
            await deletePost(postId, userId, userRole);
            setPosts((prev) => prev.filter((p) => p.id !== postId));
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete post.");
        }
    };

    const getRemainingHours = (createdAt) => {
        if (!createdAt) return 24;
        const createdMs = new Date(createdAt).getTime();
        const elapsedMs = Date.now() - createdMs;
        const remainingMs = 86400000 - elapsedMs;
        return Math.max(1, Math.ceil(remainingMs / (1000 * 60 * 60)));
    };

    const handleToggleSave = async (postId) => {
        try {
            const res = await toggleSavePost(postId, { userId: String(userId), userRole });
            setPosts((prev) => prev.map((p) => (p.id === postId ? res.data : p)));
            const isSaved = res.data.isSavedToProfile;
            alert(isSaved ? "Saved to Profile Showcase! This post will be preserved permanently on your profile." : "Removed from Profile Showcase. Post will auto-expire after 24 hours.");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to toggle profile showcase save.");
        }
    };

    const handleUpdateComment = async (commentId, postId, currentText) => {
        const newText = window.prompt("Edit your comment:", currentText);
        if (!newText || newText.trim() === currentText) return;

        try {
            const res = await updateComment(commentId, {
                userId: String(userId),
                userRole,
                commentText: newText
            });
            setCommentsMap((prev) => ({
                ...prev,
                [postId]: (prev[postId] || []).map((c) => (c.id === commentId ? res.data : c))
            }));
        } catch (err) {
            alert(err.response?.data?.message || "Failed to edit comment.");
        }
    };

    const handleDeleteComment = async (commentId, postId) => {
        if (!window.confirm("Delete this comment?")) return;

        try {
            await deleteComment(commentId, userId, userRole);
            setCommentsMap((prev) => ({
                ...prev,
                [postId]: (prev[postId] || []).filter((c) => c.id !== commentId)
            }));
            setPosts((prev) =>
                prev.map((p) => (p.id === postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) } : p))
            );
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete comment.");
        }
    };

    const toggleComments = async (postId) => {
        if (activeCommentPostId === postId) {
            setActiveCommentPostId(null);
        } else {
            setActiveCommentPostId(postId);
            try {
                const res = await getComments(postId);
                setCommentsMap((prev) => ({ ...prev, [postId]: res.data || [] }));
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleAddComment = async (postId) => {
        if (!commentText.trim()) return;
        try {
            const res = await addComment(postId, {
                userId: String(userId),
                userRole,
                userName,
                commentText
            });
            setCommentsMap((prev) => ({
                ...prev,
                [postId]: [...(prev[postId] || []), res.data]
            }));
            setCommentText("");
            setPosts((prev) =>
                prev.map((p) => (p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p))
            );
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="social-feed-container">
            {/* Story Reel */}
            <MoodReel />

            {/* Create Post Box or Student Notice */}
            {userRole === "STUDENT" ? (
                <div style={{ padding: "1.2rem 1.5rem", borderRadius: 12, background: "#f8fafc", border: "1px solid #cbd5e1", color: "#475569", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                    <div style={{ background: "rgba(220, 38, 38, 0.1)", color: "#dc2626", borderRadius: "50%", padding: "0.5rem", display: "flex" }}>
                        <FaLightbulb />
                    </div>
                    <div>
                        <strong style={{ color: "#0f172a" }}>Innovation Feed Access:</strong> Students can explore, upvote/like, and comment on updates. Official posts are published by College Administration, Departments, Faculty Mentors, and Corporate Clients.
                    </div>
                </div>
            ) : (
                <div className="create-post-card">
                    <div className="create-post-header">Share an Innovation Update ({userRole})</div>
                    <form onSubmit={handleCreatePost}>
                        <textarea
                            className="post-textarea"
                            placeholder="What project are you working on today? Share a status, research update, announcement, image, video, PDF, or zip..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />

                        {mediaUrl && (
                            <div style={{ margin: "0.5rem 0", padding: "0.5rem 0.8rem", background: "#f1f5f9", borderRadius: 8, fontSize: "0.85rem", color: "#0f172a", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span><FaPaperclip style={{ color: "#dc2626" }} /> <strong>Attached:</strong> {mediaUrl.substring(mediaUrl.lastIndexOf("/") + 1)} ({mediaType})</span>
                                <button type="button" onClick={() => { setMediaUrl(""); setMediaType(""); }} style={{ border: "none", background: "transparent", color: "#dc2626", cursor: "pointer", fontWeight: 700 }}>Remove</button>
                            </div>
                        )}

                        <div className="post-options-bar">
                            <div className="status-tag-selector">
                                <span style={{ fontSize: "0.85rem", color: "#94a3b8", fontWeight: 600 }}>Category:</span>
                                {STATUS_TAGS.map((t) => (
                                    <button
                                        type="button"
                                        key={t.label}
                                        className={`status-pill-btn ${selectedTag === t.label ? "active" : ""}`}
                                        onClick={() => setSelectedTag(selectedTag === t.label ? "" : t.label)}
                                    >
                                        {t.icon} {t.label}
                                    </button>
                                ))}

                                <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer" }}>
                                    <FaPaperclip style={{ color: "#dc2626" }} /> {uploading ? "Uploading..." : "Attach Media"}
                                    <input type="file" onChange={handleFileUpload} style={{ display: "none" }} disabled={uploading} />
                                </label>
                            </div>
                            <button type="submit" className="publish-btn" disabled={uploading}>
                                <FaPaperPlane /> Publish Post
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Posts Stream */}
            {loading ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#cbd5e1" }}>Loading Innovation Feed...</div>
            ) : posts.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                    No active community posts in the last 24 hours. Be the first to share an update!
                </div>
            ) : (
                posts.map((post) => {
                    const isMyPost = String(post.authorId) === String(userId) || userRole === "ADMIN" || userRole === "COLLEGE";
                    return (
                        <div key={post.id} className="post-card">
                            <div className="post-header">
                                <div className="post-author-info">
                                    <div className="post-author-avatar">
                                        {(post.authorName || "U").slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <Link to={`/p/${post.authorRole || 'STUDENT'}/${post.authorId}`} className="post-author-name" style={{ color: "#0f172a", textDecoration: "none", fontWeight: 800 }}>
                                            {post.authorName}
                                        </Link>
                                        <div>
                                            <span style={{ fontSize: "0.8rem", color: "#dc2626", fontWeight: 700 }}>{post.authorRole}</span>
                                            <span style={{ fontSize: "0.8rem", color: "#64748b" }}> • ID: {post.authorId}</span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                    <span style={{ fontSize: "0.75rem", background: post.isSavedToProfile ? "#dcfce7" : "#fef3c7", color: post.isSavedToProfile ? "#15803d" : "#b45309", padding: "0.2rem 0.6rem", borderRadius: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                        <FaClock /> {post.isSavedToProfile ? "Saved Showcase" : `24h Feed (${getRemainingHours(post.createdAt)}h left)`}
                                    </span>
                                    <span className="post-type-badge">
                                        {post.postType || "STATUS"}
                                    </span>
                                    {canManagePost(post) && (
                                        <div style={{ display: "flex", gap: "0.3rem" }}>
                                            <button
                                                type="button"
                                                title={post.isSavedToProfile ? "Remove from Profile Showcase" : "Save to Profile Showcase (Preserves post permanently)"}
                                                style={{ border: "none", background: post.isSavedToProfile ? "#15803d" : "#f1f5f9", color: post.isSavedToProfile ? "#ffffff" : "#334155", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", fontWeight: 700, fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                                onClick={() => handleToggleSave(post.id)}
                                            >
                                                {post.isSavedToProfile ? <FaBookmark /> : <FaRegBookmark />} {post.isSavedToProfile ? "Saved" : "Save Showcase"}
                                            </button>
                                            <button
                                                type="button"
                                                title="Edit post"
                                                style={{ border: "none", background: "#f1f5f9", color: "#334155", borderRadius: 6, padding: "0.35rem 0.5rem", cursor: "pointer" }}
                                                onClick={() => openEditModal(post)}
                                            >
                                                <FaPenToSquare />
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete post and Cloudinary file"
                                                style={{ border: "none", background: "#fef2f2", color: "#dc2626", borderRadius: 6, padding: "0.35rem 0.5rem", cursor: "pointer" }}
                                                onClick={() => handleDeletePost(post.id)}
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="post-content">{post.content}</div>

                            {/* Render Attached Media from Cloudinary */}
                            {post.mediaUrl && (
                                <div style={{ marginTop: "0.8rem", borderRadius: 8, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                                    {post.mediaType === "video" || post.mediaUrl.match(/\.(mp4|mov|avi|webm)$/i) ? (
                                        <video src={post.mediaUrl} controls style={{ width: "100%", maxHeight: 380, background: "#000" }} />
                                    ) : post.mediaType === "image" || post.mediaUrl.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i) ? (
                                        <img src={post.mediaUrl} alt="Attached Media" style={{ width: "100%", maxHeight: 420, objectFit: "cover" }} />
                                    ) : (
                                        <a
                                            href={post.mediaUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            download
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "0.5rem",
                                                padding: "0.75rem 1rem",
                                                background: "#f8fafc",
                                                color: "#2563eb",
                                                fontWeight: 700,
                                                textDecoration: "none",
                                                width: "100%",
                                                boxSizing: "border-box"
                                            }}
                                        >
                                            <FaFileLines style={{ color: "#dc2626", fontSize: "1.2rem" }} /> View / Download Cloudinary Attachment
                                        </a>
                                    )}
                                </div>
                            )}

                            <div className="post-actions">
                                <button className="action-btn" onClick={() => handleLike(post.id)}>
                                    <FaHeart style={{ color: post.likesCount > 0 ? "#dc2626" : "inherit" }} /> {post.likesCount || 0} Likes
                                </button>
                                <button className="action-btn" onClick={() => toggleComments(post.id)}>
                                    <FaComment /> {post.commentsCount || 0} Comments
                                </button>
                            </div>

                            {/* Comments Accordion */}
                            {activeCommentPostId === post.id && (
                                <div className="comments-section">
                                    <div className="comment-input-flex">
                                        <input
                                            type="text"
                                            className="comment-input"
                                            placeholder="Write a comment..."
                                            value={commentText}
                                            onChange={(e) => setCommentText(e.target.value)}
                                        />
                                        <button className="comment-submit-btn" onClick={() => handleAddComment(post.id)}>
                                            Send
                                        </button>
                                    </div>

                                    {(commentsMap[post.id] || []).map((c) => {
                                        const isCommentAuthor = String(c.userId) === String(userId) && (c.userRole || "STUDENT").toUpperCase() === userRole;
                                        const canManageComment = isCommentAuthor || canManagePost(post);
                                        return (
                                            <div key={c.id} className="comment-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <div>
                                                    <Link to={`/p/${c.userRole || 'STUDENT'}/${c.userId}`} className="comment-author" style={{ color: "#dc2626", textDecoration: "none", fontWeight: 700 }}>
                                                        {c.userName}:
                                                    </Link>
                                                    <span> {c.commentText}</span>
                                                </div>
                                                {canManageComment && (
                                                    <div style={{ display: "flex", gap: "0.4rem", marginLeft: "0.5rem" }}>
                                                        <button
                                                            type="button"
                                                            title="Edit comment"
                                                            style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "0.8rem" }}
                                                            onClick={() => handleUpdateComment(c.id, post.id, c.commentText)}
                                                        >
                                                            <FaPenToSquare />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            title="Delete comment"
                                                            style={{ border: "none", background: "transparent", color: "#dc2626", cursor: "pointer", fontSize: "0.8rem" }}
                                                            onClick={() => handleDeleteComment(c.id, post.id)}
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })
            )}

            {/* EDIT POST MODAL */}
            {editingPost && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                    <div style={{ background: "#ffffff", borderRadius: 16, maxWidth: 540, width: "100%", padding: "1.5rem", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                            <h3 style={{ margin: 0, color: "#0f172a", fontSize: "1.15rem", fontWeight: 800 }}>Edit Innovation Post</h3>
                            <button type="button" onClick={() => setEditingPost(null)} style={{ border: "none", background: "transparent", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}><FaXmark /></button>
                        </div>
                        <form onSubmit={handleUpdatePost}>
                            <textarea
                                className="post-textarea"
                                style={{ minHeight: 110 }}
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                            />

                            {editMediaUrl && (
                                <div style={{ margin: "0.5rem 0", padding: "0.5rem 0.8rem", background: "#f1f5f9", borderRadius: 8, fontSize: "0.85rem", color: "#0f172a", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                    <span><FaPaperclip style={{ color: "#dc2626" }} /> <strong>Media:</strong> {editMediaUrl.substring(editMediaUrl.lastIndexOf("/") + 1)}</span>
                                    <button type="button" onClick={() => { setEditMediaUrl(""); setEditMediaType(""); }} style={{ border: "none", background: "transparent", color: "#dc2626", cursor: "pointer", fontWeight: 700 }}>Remove</button>
                                </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" }}>
                                <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer" }}>
                                    <FaPaperclip style={{ color: "#dc2626" }} /> Replace Media
                                    <input type="file" onChange={(e) => handleFileUpload(e, true)} style={{ display: "none" }} disabled={uploading} />
                                </label>

                                <div style={{ display: "flex", gap: "0.6rem" }}>
                                    <button type="button" onClick={() => setEditingPost(null)} style={{ padding: "0.5rem 1rem", borderRadius: 8, border: "1px solid #cbd5e1", background: "#f1f5f9", color: "#334155", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                                    <button type="submit" style={{ padding: "0.5rem 1.2rem", borderRadius: 8, border: "none", background: "#dc2626", color: "#ffffff", fontWeight: 700, cursor: "pointer" }} disabled={uploading}>Save Changes</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
