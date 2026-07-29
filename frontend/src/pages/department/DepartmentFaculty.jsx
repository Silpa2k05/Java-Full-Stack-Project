import { useEffect, useState } from "react";
import {
    getDepartmentFaculty,
    updateDepartmentFaculty,
    deleteDepartmentFaculty,
    deleteDepartmentFaculties
} from "../../api/departmentApi";
import "./DepartmentList.css";

export default function DepartmentFaculty() {
    const [faculty, setFaculty] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadFaculty = async () => {
        setLoading(true);
        try {
            const response = await getDepartmentFaculty();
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

    const filteredFaculty = faculty.filter((m) => {
        const query = search.toLowerCase();
        return (m.name || "").toLowerCase().includes(query) ||
            (m.facultyId || "").toLowerCase().includes(query) ||
            (m.email || "").toLowerCase().includes(query) ||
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
            await deleteDepartmentFaculties(selectedIds);
            loadFaculty();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected faculty records.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this faculty record?")) return;
        try {
            await deleteDepartmentFaculty(id);
            loadFaculty();
        } catch {
            alert("Unable to delete faculty.");
        }
    };

    const handleEdit = async (member) => {
        const name = window.prompt("Faculty Name", member.name);
        const email = window.prompt("Email", member.email);
        const mobileNumber = window.prompt("Mobile Number", member.mobileNumber);

        if (name == null || email == null || mobileNumber == null) {
            return;
        }

        try {
            await updateDepartmentFaculty(member.id, {
                name,
                email,
                mobileNumber
            });
            loadFaculty();
        } catch {
            alert("Unable to update faculty.");
        }
    };

    return (
        <div className="department-list-page">
            <div className="department-list-header">
                <div>
                    <h1>Department Faculty</h1>
                    <p>Faculty members from your department.</p>
                </div>
                <div className="department-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !faculty.length}>
                        {selectedIds.length === faculty.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar" style={{ marginBottom: "1.5rem" }}>
                <input
                    type="text"
                    placeholder="Search department faculty by ID, name, email, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="department-list-table-wrapper">
                <table className="department-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Faculty ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFaculty.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center", padding: "2rem" }}>No faculty records found for this department.</td>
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
                                    <td>{member.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${member.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {member.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(member)}>Edit</button>
                                        <button className="danger" onClick={() => handleDelete(member.id)}>Delete</button>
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
