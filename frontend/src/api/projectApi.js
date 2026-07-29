import apiClient from "./apiClient";

// Completed Projects Store APIs
export const getProjects = () => apiClient.get("/api/projects");
export const getProjectById = (id) => apiClient.get(`/api/projects/${id}`);
export const createProject = (payload) => apiClient.post("/api/projects", payload);
export const updateProject = (id, payload) => apiClient.put(`/api/projects/${id}`, payload);
export const deleteProject = (id) => apiClient.delete(`/api/projects/${id}`);
export const searchProjects = (keyword) => apiClient.get(`/api/projects/search`, { params: { keyword } });

// Work / Teammate / Skill Request APIs (project_requests table)
export const getWorkRequests = () => apiClient.get("/api/projects/requests");
export const getWorkRequestById = (id) => apiClient.get(`/api/projects/requests/${id}`);
export const createWorkRequest = (payload) => apiClient.post("/api/projects/requests", payload);
export const updateWorkRequest = (id, payload) => apiClient.put(`/api/projects/requests/${id}`, payload);
export const deleteWorkRequest = (id) => apiClient.delete(`/api/projects/requests/${id}`);
export const searchWorkRequests = (keyword) => apiClient.get(`/api/projects/requests/search`, { params: { keyword } });

// Contributor Tagging & Badge Verification APIs
export const tagContributor = (projectId, contributorIdStr, contributorRole, contributorName) =>
    apiClient.post(`/api/projects/${projectId}/tags?contributorIdStr=${contributorIdStr}&contributorRole=${contributorRole}&contributorName=${encodeURIComponent(contributorName || '')}`);
export const getProjectTags = (projectId) => apiClient.get(`/api/projects/${projectId}/tags`);
export const verifyTag = (projectId, contributorIdStr, contributorRole) =>
    apiClient.post(`/api/projects/${projectId}/tags/verify?contributorIdStr=${contributorIdStr}&contributorRole=${contributorRole}`);
export const getUserTaggedProjects = (contributorIdStr, contributorRole) =>
    apiClient.get(`/api/projects/user-tagged-projects?contributorIdStr=${contributorIdStr}&contributorRole=${contributorRole}`);
