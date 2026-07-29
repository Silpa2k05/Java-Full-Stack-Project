import apiClient from "./apiClient";

export const getDepartments = () => apiClient.get("/api/department/list");
export const updateDepartment = (id, payload) => apiClient.patch(`/api/admin/departments/${id}`, payload);
export const activateDepartment = (id) => apiClient.patch(`/api/admin/departments/${id}/activate`);
export const deactivateDepartment = (id) => apiClient.patch(`/api/admin/departments/${id}/deactivate`);
export const deleteDepartment = (id) => apiClient.delete(`/api/admin/departments/${id}`);
export const deleteDepartments = (ids) => apiClient.delete(`/api/admin/departments`, { data: { ids } });

export const getStudents = () => apiClient.get("/api/admin/students");
export const updateStudent = (id, payload) => apiClient.patch(`/api/admin/students/${id}`, payload);
export const deleteStudent = (id) => apiClient.delete(`/api/admin/students/${id}`);
export const deleteStudents = (ids) => apiClient.delete(`/api/admin/students`, { data: { ids } });

export const getFaculty = () => apiClient.get("/api/admin/faculty");
export const updateFaculty = (id, payload) => apiClient.patch(`/api/admin/faculty/${id}`, payload);
export const deleteFaculty = (id) => apiClient.delete(`/api/admin/faculty/${id}`);
export const deleteFacultyMembers = (ids) => apiClient.delete(`/api/admin/faculty`, { data: { ids } });

export const getClients = () => apiClient.get("/api/admin/clients");
export const updateClient = (id, payload) => apiClient.patch(`/api/admin/clients/${id}`, payload);
export const deleteClient = (id) => apiClient.delete(`/api/admin/clients/${id}`);
export const deleteClients = (ids) => apiClient.delete(`/api/admin/clients`, { data: { ids } });
