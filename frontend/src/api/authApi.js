import apiClient from "./apiClient";

export const login = (data) => {
    return apiClient.post("/api/auth/login", data);
};