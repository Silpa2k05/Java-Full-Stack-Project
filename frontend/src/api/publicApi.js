import apiClient from "./apiClient";

export const getPublicProfile = (userRole, userId) => {
    if (userId) {
        return apiClient.get(`/api/public/p/${userRole}/${userId}`);
    }
    return apiClient.get(`/api/public/p/${userRole}`);
};
