import apiClient from "./apiClient";

export const getDepartmentDashboard = () => apiClient.get("/api/department/dashboard");

export const getDepartmentFaculty = () => apiClient.get("/api/department/faculty");
export const updateDepartmentFaculty = (id, payload) => apiClient.patch(`/api/department/faculty/${id}`, payload);
export const deleteDepartmentFaculty = (id) => apiClient.delete(`/api/department/faculty/${id}`);
export const deleteDepartmentFaculties = (ids) => apiClient.delete(`/api/department/faculty`, { data: { ids } });

export const getDepartmentStudents = () => apiClient.get("/api/department/students");
export const updateDepartmentStudent = (id, payload) => apiClient.patch(`/api/department/students/${id}`, payload);
export const deleteDepartmentStudent = (id) => apiClient.delete(`/api/department/students/${id}`);
export const deleteDepartmentStudents = (ids) => apiClient.delete(`/api/department/students`, { data: { ids } });
