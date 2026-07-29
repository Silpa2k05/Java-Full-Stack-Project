import apiClient from "./apiClient";

const getRoleBase = (role) => {
    if (!role) return null;
    const normalized = role.toLowerCase().replace(/^role_/, "");

    if (normalized.includes("student")) {
        return "/api/student";
    }

    if (normalized.includes("faculty")) {
        return "/api/faculty";
    }

    if (normalized.includes("client")) {
        return "/api/clients";
    }

    if (normalized.includes("department")) {
        return "/api/department";
    }

    return null;
};

export const getMyProfile = (role) => {
    const base = getRoleBase(role);
    return apiClient.get(`${base}/me`);
};

export const updateMyProfile = (role, payload) => {
    const base = getRoleBase(role);
    return apiClient.put(`${base}/me`, payload);
};

export const changePassword = (role, payload) => {
    const base = getRoleBase(role);
    return apiClient.put(`${base}/change-password`, payload);
};
