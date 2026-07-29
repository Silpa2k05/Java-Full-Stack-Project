import { useEffect, useState } from "react";
import {
    getDepartmentStudents,
    updateDepartmentStudent,
    deleteDepartmentStudent,
    deleteDepartmentStudents
} from "../../api/departmentApi";
import "./DepartmentList.css";

export default function DepartmentStudents() {
    const [students, setStudents] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadStudents = async () => {
        setLoading(true);
        try {
            const response = await getDepartmentStudents();
            setStudents(response.data);
        } catch {
            alert("Unable to load student records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStudents();
    }, []);

    const filteredStudents = students.filter((s) => {
        const query = search.toLowerCase();
        return (s.name || "").toLowerCase().includes(query) ||
            (s.studentId || "").toLowerCase().includes(query) ||
            (s.email || "").toLowerCase().includes(query) ||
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
        if (!window.confirm("Delete selected student records?")) return;

        try {
            await deleteDepartmentStudents(selectedIds);
            loadStudents();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected student records.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this student record?")) return;
        try {
            await deleteDepartmentStudent(id);
            loadStudents();
        } catch {
            alert("Unable to delete student.");
        }
    };

    const handleEdit = async (student) => {
        const name = window.prompt("Student Name", student.name);
        const email = window.prompt("Email", student.email);
        const mobileNumber = window.prompt("Mobile Number", student.mobileNumber);
        const passingYear = window.prompt("Passing Year", student.passingYear || "");
        const about = window.prompt("About", student.about || "");

        if (name == null || email == null || mobileNumber == null || passingYear == null || about == null) {
            return;
        }

        try {
            await updateDepartmentStudent(student.id, {
                name,
                email,
                mobileNumber,
                passingYear: Number(passingYear),
                about
            });
            loadStudents();
        } catch {
            alert("Unable to update student.");
        }
    };

    return (
        <div className="department-list-page">
            <div className="department-list-header">
                <div>
                    <h1>Department Students</h1>
                    <p>Students enrolled in your department.</p>
                </div>
                <div className="department-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !students.length}>
                        {selectedIds.length === students.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar" style={{ marginBottom: "1.5rem" }}>
                <input
                    type="text"
                    placeholder="Search department students by ID, name, email, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="department-list-table-wrapper">
                <table className="department-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Student ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center", padding: "2rem" }}>No students found for this department.</td>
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
                                    <td>{student.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${student.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {student.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(student)}>Edit</button>
                                        <button className="danger" onClick={() => handleDelete(student.id)}>Delete</button>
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
