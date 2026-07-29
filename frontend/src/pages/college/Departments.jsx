import { useEffect, useState } from "react";
import { getDepartments, updateDepartment, deleteDepartment, deleteDepartments } from "../../api/adminApi";
import "./AdminList.css";

export default function Departments() {
    const [departments, setDepartments] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadDepartments = async () => {
        setLoading(true);
        try {
            const response = await getDepartments();
            setDepartments(response.data);
        } catch {
            alert("Unable to load departments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDepartments();
    }, []);

    const filteredDepartments = departments.filter((d) => {
        const query = search.toLowerCase();
        return (d.departmentName || "").toLowerCase().includes(query) ||
            (d.departmentId || "").toLowerCase().includes(query) ||
            (d.email || "").toLowerCase().includes(query) ||
            (d.mobileNumber || "").toLowerCase().includes(query);
    });

    const toggleSelect = (id) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === departments.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(departments.map((item) => item.id));
        }
    };

    const handleDeleteSelected = async () => {
        if (!selectedIds.length) {
            alert("Please select departments to delete.");
            return;
        }

        if (!window.confirm("Delete selected departments?")) return;

        try {
            await deleteDepartments(selectedIds);
            loadDepartments();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected departments.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this department?")) return;

        try {
            await deleteDepartment(id);
            loadDepartments();
        } catch {
            alert("Unable to delete department.");
        }
    };

    const handleEdit = async (department) => {
        const name = window.prompt("Department Name", department.departmentName);
        const email = window.prompt("Email", department.email);
        const mobileNumber = window.prompt("Mobile Number", department.mobileNumber);

        if (name == null || email == null || mobileNumber == null) {
            return;
        }

        try {
            await updateDepartment(department.id, { departmentName: name, email, mobileNumber });
            loadDepartments();
        } catch {
            alert("Unable to update department.");
        }
    };

    return (
        <div className="admin-list-page">
            <div className="admin-list-header">
                <h1>Departments Directory</h1>
                <div className="admin-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !departments.length}>
                        {selectedIds.length === departments.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar">
                <input
                    type="text"
                    placeholder="Search departments by ID, name, email, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-list-table-wrapper">
                <table className="admin-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Department ID</th>
                            <th>Department Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDepartments.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center", padding: "2rem" }}>No departments found.</td>
                            </tr>
                        ) : (
                            filteredDepartments.map((department) => (
                                <tr key={department.id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(department.id)}
                                            onChange={() => toggleSelect(department.id)}
                                        />
                                    </td>
                                    <td><strong>{department.departmentId}</strong></td>
                                    <td>{department.departmentName}</td>
                                    <td>{department.email}</td>
                                    <td>{department.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${department.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {department.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(department)}>Edit</button>
                                        <button onClick={() => handleDelete(department.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
