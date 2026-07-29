import { useEffect, useState } from "react";
import { getDepartments, getStudents, updateStudent, deleteStudent, deleteStudents } from "../../api/adminApi";
import "./AdminList.css";

export default function Students() {
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadStudents = async () => {
        setLoading(true);
        try {
            const response = await getStudents();
            setStudents(response.data);
        } catch {
            alert("Unable to load students.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStudents();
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

    const filteredStudents = students.filter((s) => {
        const query = search.toLowerCase();
        return (s.name || "").toLowerCase().includes(query) ||
            (s.studentId || "").toLowerCase().includes(query) ||
            (s.email || "").toLowerCase().includes(query) ||
            (s.department || "").toLowerCase().includes(query) ||
            (s.mobileNumber || "").toLowerCase().includes(query);
    });

    const toggleSelect = (id) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === students.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(students.map((item) => item.id));
        }
    };

    const handleDeleteSelected = async () => {
        if (!selectedIds.length) {
            alert("Please select students to delete.");
            return;
        }

        if (!window.confirm("Delete selected students?")) return;

        try {
            await deleteStudents(selectedIds);
            loadStudents();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected students.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this student?")) return;

        try {
            await deleteStudent(id);
            loadStudents();
        } catch {
            alert("Unable to delete student.");
        }
    };

    const handleEdit = async (student) => {
        const name = window.prompt("Student Name", student.name);
        const email = window.prompt("Email", student.email);
        const mobileNumber = window.prompt("Mobile Number", student.mobileNumber);
        const departmentId = window.prompt(
            "Department ID",
            student.departmentId ? String(student.departmentId) : student.department || ""
        );

        if (name == null || email == null || mobileNumber == null || departmentId == null) {
            return;
        }

        try {
            await updateStudent(student.id, {
                name,
                email,
                mobileNumber,
                departmentId,
            });
            loadStudents();
        } catch {
            alert("Unable to update student.");
        }
    };

    return (
        <div className="admin-list-page">
            <div className="admin-list-header">
                <h1>Students Directory</h1>
                <div className="admin-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !students.length}>
                        {selectedIds.length === students.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar">
                <input
                    type="text"
                    placeholder="Search students by ID, name, email, department, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-list-table-wrapper">
                <table className="admin-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Student ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan="8" style={{ textAlign: "center", padding: "2rem" }}>No students found.</td>
                            </tr>
                        ) : (
                            filteredStudents.map((student) => (
                                <tr key={student.id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(student.id)}
                                            onChange={() => toggleSelect(student.id)}
                                        />
                                    </td>
                                    <td><strong>{student.studentId}</strong></td>
                                    <td>{student.name}</td>
                                    <td>{student.email}</td>
                                    <td>{student.department}</td>
                                    <td>{student.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${student.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {student.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(student)}>Edit</button>
                                        <button onClick={() => handleDelete(student.id)}>Delete</button>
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
