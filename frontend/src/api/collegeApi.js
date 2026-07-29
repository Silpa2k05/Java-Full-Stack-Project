import apiClient from "./apiClient";

export const getDashboardStats = () => apiClient.get("/api/admin/dashboard");
export const registerDepartment = (payload) => apiClient.post("/api/department/register", payload);
export const registerStudent = (payload) => apiClient.post("/api/student/register", payload);
export const registerFaculty = (payload) => apiClient.post("/api/faculty", payload);
export const registerClient = (payload) => apiClient.post("/api/clients/register", payload);
export const getProjects = () => apiClient.get("/api/projects");
