import { useEffect, useState } from "react";
import { getDepartments, getFaculty, updateFaculty, deleteFaculty, deleteFacultyMembers } from "../../api/adminApi";
import "./AdminList.css";

export default function Faculty() {
    const [faculty, setFaculty] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadFaculty = async () => {
        setLoading(true);
        try {
            const response = await getFaculty();
            setFaculty(response.data);
        } catch {
            alert("Unable to load faculty records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFaculty();
    }, []);

    useEffect(() => {
        const loadDepartments = async () => {
            try {
                const response = await getDepartments();
                setDepartments(response?.data || []);
            } catch {
                setDepartments([]);
            }
        };

        loadDepartments();
    }, []);

    const filteredFaculty = faculty.filter((m) => {
        const query = search.toLowerCase();
        return (m.name || "").toLowerCase().includes(query) ||
            (m.facultyId || "").toLowerCase().includes(query) ||
            (m.email || "").toLowerCase().includes(query) ||
            (m.departmentName || "").toLowerCase().includes(query) ||
            (m.mobileNumber || "").toLowerCase().includes(query);
    });

    const toggleSelect = (id) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === faculty.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(faculty.map((item) => item.id));
        }
    };

    const handleDeleteSelected = async () => {
        if (!selectedIds.length) {
            alert("Please select faculty records to delete.");
            return;
        }

        if (!window.confirm("Delete selected faculty records?")) return;

        try {
            await deleteFacultyMembers(selectedIds);
            loadFaculty();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected faculty records.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this faculty record?")) return;

        try {
            await deleteFaculty(id);
            loadFaculty();
        } catch {
            alert("Unable to delete faculty.");
        }
    };

    const handleEdit = async (member) => {
        const name = window.prompt("Faculty Name", member.name);
        const email = window.prompt("Email", member.email);
        const mobileNumber = window.prompt("Mobile Number", member.mobileNumber);
        const departmentId = window.prompt(
            "Department ID",
            member.departmentId ? String(member.departmentId) : member.departmentName || ""
        );

        if (name == null || email == null || mobileNumber == null || departmentId == null) {
            return;
        }

        try {
            await updateFaculty(member.id, {
                name,
                email,
                mobileNumber,
                departmentId,
            });
            loadFaculty();
        } catch {
            alert("Unable to update faculty.");
        }
    };

    return (
        <div className="admin-list-page">
            <div className="admin-list-header">
                <h1>Faculty Directory</h1>
                <div className="admin-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !faculty.length}>
                        {selectedIds.length === faculty.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar">
                <input
                    type="text"
                    placeholder="Search faculty by ID, name, email, department, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-list-table-wrapper">
                <table className="admin-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Faculty ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFaculty.length === 0 ? (
                            <tr>
                                <td colSpan="8" style={{ textAlign: "center", padding: "2rem" }}>No faculty records found.</td>
                            </tr>
                        ) : (
                            filteredFaculty.map((member) => (
                                <tr key={member.id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(member.id)}
                                            onChange={() => toggleSelect(member.id)}
                                        />
                                    </td>
                                    <td><strong>{member.facultyId}</strong></td>
                                    <td>{member.name}</td>
                                    <td>{member.email}</td>
                                    <td>{member.departmentName || "MITS Faculty"}</td>
                                    <td>{member.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${member.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {member.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(member)}>Edit</button>
                                        <button onClick={() => handleDelete(member.id)}>Delete</button>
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
