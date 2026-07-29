import apiClient from "./apiClient";

export const getAllBadges = () => apiClient.get("/api/badges");
export const getUserBadges = (userId, userType = "STUDENT") => apiClient.get(`/api/badges/user/${userId}?userType=${userType}`);
export const awardBadge = (payload) => apiClient.post("/api/badges/award", payload);
