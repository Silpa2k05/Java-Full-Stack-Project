import apiClient from "./apiClient";

export const submitJoinRequest = (projectId, payload) => apiClient.post(`/api/projects/${projectId}/join-requests`, payload);
export const getJoinRequests = (projectId) => apiClient.get(`/api/projects/${projectId}/join-requests`);
export const getUserJoinRequests = (applicantId, applicantRole) => apiClient.get(`/api/projects/user-join-requests?applicantId=${applicantId}&applicantRole=${applicantRole}`);
export const reviewJoinRequest = (requestId, accept) => apiClient.put(`/api/projects/join-requests/${requestId}?accept=${accept}`);

export const submitAccessRequest = (projectId, payload) => apiClient.post(`/api/projects/${projectId}/access-requests`, payload);
export const getAccessRequests = (projectId) => apiClient.get(`/api/projects/${projectId}/access-requests`);
export const getUserAccessRequests = (requesterId, requesterRole) => apiClient.get(`/api/projects/user-access-requests?requesterId=${requesterId}&requesterRole=${requesterRole}`);
export const reviewAccessRequest = (requestId, approve) => apiClient.put(`/api/projects/access-requests/${requestId}?approve=${approve}`);
export const checkAccess = (projectId, userId, userRole) => apiClient.get(`/api/projects/${projectId}/access-check?userId=${userId}&userRole=${userRole}`);

// Work Request Teammate Applications
export const applyToWorkRequest = (workRequestId, payload) => apiClient.post(`/api/work-requests/${workRequestId}/apply`, payload);
export const getWorkRequestApplications = (workRequestId) => apiClient.get(`/api/work-requests/${workRequestId}/applications`);
export const getMyWorkRequestApplications = (applicantIdStr, applicantRole) => apiClient.get(`/api/work-requests/my-applications?applicantIdStr=${encodeURIComponent(applicantIdStr)}&applicantRole=${applicantRole}`);
export const reviewWorkRequestApplication = (applicationId, accept) => apiClient.put(`/api/work-requests/applications/${applicationId}?accept=${accept}`);
