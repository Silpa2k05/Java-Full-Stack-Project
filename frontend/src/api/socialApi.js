import apiClient from "./apiClient";

export const followUser = (payload) => apiClient.post("/api/social/follow", payload);
export const unfollowUser = (payload) => apiClient.post("/api/social/unfollow", payload);
export const isFollowing = (followerId, followerType, followingId, followingType) => 
    apiClient.get(`/api/social/is-following?followerId=${followerId}&followerType=${followerType}&followingId=${followingId}&followingType=${followingType}`);
export const getFollowCounts = (userId, userType) => apiClient.get(`/api/social/counts?userId=${userId}&userType=${userType}`);

export const createPost = (payload) => apiClient.post("/api/social/posts", payload);
export const updatePost = (postId, payload) => apiClient.put(`/api/social/posts/${postId}`, payload);
export const deletePost = (postId, requesterId, requesterRole) => apiClient.delete(`/api/social/posts/${postId}?requesterId=${requesterId}&requesterRole=${requesterRole}`);
export const getAllPosts = () => apiClient.get("/api/social/posts");
export const getUserPosts = (authorId, authorRole = "STUDENT") => apiClient.get(`/api/social/posts/user/${authorId}?authorRole=${authorRole}`);
export const likePost = (postId, payload) => apiClient.post(`/api/social/posts/${postId}/like`, payload);
export const toggleSavePost = (postId, payload) => apiClient.post(`/api/social/posts/${postId}/save`, payload);
export const addComment = (postId, payload) => apiClient.post(`/api/social/posts/${postId}/comments`, payload);
export const updateComment = (commentId, payload) => apiClient.put(`/api/social/comments/${commentId}`, payload);
export const deleteComment = (commentId, userId, userRole) => apiClient.delete(`/api/social/comments/${commentId}?userId=${userId}&userRole=${userRole}`);
export const getComments = (postId) => apiClient.get(`/api/social/posts/${postId}/comments`);
