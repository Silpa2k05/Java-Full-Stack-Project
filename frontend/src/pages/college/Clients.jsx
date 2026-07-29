import { useEffect, useState } from "react";
import { getClients, updateClient, deleteClient, deleteClients } from "../../api/adminApi";
import "./AdminList.css";

export default function Clients() {
    const [clients, setClients] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const loadClients = async () => {
        setLoading(true);
        try {
            const response = await getClients();
            setClients(response.data);
        } catch {
            alert("Unable to load clients.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const filteredClients = clients.filter((c) => {
        const query = search.toLowerCase();
        return (c.name || "").toLowerCase().includes(query) ||
            (c.clientId || "").toLowerCase().includes(query) ||
            (c.email || "").toLowerCase().includes(query) ||
            (c.clientType || "").toLowerCase().includes(query) ||
            (c.mobileNumber || "").toLowerCase().includes(query);
    });

    const toggleSelect = (id) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === clients.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(clients.map((item) => item.id));
        }
    };

    const handleDeleteSelected = async () => {
        if (!selectedIds.length) {
            alert("Please select clients to delete.");
            return;
        }

        if (!window.confirm("Delete selected clients?")) return;

        try {
            await deleteClients(selectedIds);
            loadClients();
            setSelectedIds([]);
        } catch {
            alert("Failed to delete selected clients.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this client?")) return;

        try {
            await deleteClient(id);
            loadClients();
        } catch {
            alert("Unable to delete client.");
        }
    };

    const handleEdit = async (client) => {
        const name = window.prompt("Client Name", client.name);
        const email = window.prompt("Email", client.email);
        const mobileNumber = window.prompt("Mobile Number", client.mobileNumber);
        const about = window.prompt("About", client.about);

        if (name == null || email == null || mobileNumber == null || about == null) {
            return;
        }

        try {
            await updateClient(client.id, {
                name,
                email,
                mobileNumber,
                about,
            });
            loadClients();
        } catch {
            alert("Unable to update client.");
        }
    };

    return (
        <div className="admin-list-page">
            <div className="admin-list-header">
                <h1>Client Organizations & Partners</h1>
                <div className="admin-list-actions">
                    <button onClick={handleSelectAll} disabled={loading || !clients.length}>
                        {selectedIds.length === clients.length ? "Unselect All" : "Select All"}
                    </button>
                    <button onClick={handleDeleteSelected} disabled={loading || !selectedIds.length}>
                        Delete Selected ({selectedIds.length})
                    </button>
                </div>
            </div>

            <div className="admin-search-bar">
                <input
                    type="text"
                    placeholder="Search clients by ID, name, email, partner type, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-list-table-wrapper">
                <table className="admin-list-table">
                    <thead>
                        <tr>
                            <th />
                            <th>Client ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Client Type</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.length === 0 ? (
                            <tr>
                                <td colSpan="8" style={{ textAlign: "center", padding: "2rem" }}>No clients found.</td>
                            </tr>
                        ) : (
                            filteredClients.map((client) => (
                                <tr key={client.id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(client.id)}
                                            onChange={() => toggleSelect(client.id)}
                                        />
                                    </td>
                                    <td><strong>{client.clientId}</strong></td>
                                    <td>{client.name}</td>
                                    <td>{client.email}</td>
                                    <td>
                                        <span
                                            style={{
                                                padding: "0.25rem 0.75rem",
                                                borderRadius: 6,
                                                fontSize: "0.75rem",
                                                fontWeight: 700,
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "0.3rem",
                                                background: (client.clientType || "").toLowerCase().includes("startup") ? "#eff6ff" : (client.clientType || "").toLowerCase().includes("mnc") ? "#ecfdf5" : "#f1f5f9",
                                                color: (client.clientType || "").toLowerCase().includes("startup") ? "#2563eb" : (client.clientType || "").toLowerCase().includes("mnc") ? "#059669" : "#334155",
                                                border: "1px solid " + ((client.clientType || "").toLowerCase().includes("startup") ? "#bfdbfe" : (client.clientType || "").toLowerCase().includes("mnc") ? "#a7f3d0" : "#cbd5e1")
                                            }}
                                        >
                                            {(client.clientType || "").toLowerCase().includes("startup") ? "★ " : (client.clientType || "").toLowerCase().includes("mnc") ? "🛡 " : "🏢 "}
                                            {client.clientType || "Client Partner"}
                                        </span>
                                    </td>
                                    <td>{client.mobileNumber}</td>
                                    <td>
                                        <span className={`status-pill ${client.status === "ACTIVE" ? "status-active" : "status-pending"}`}>
                                            {client.status || "ACTIVE"}
                                        </span>
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(client)}>Edit</button>
                                        <button onClick={() => handleDelete(client.id)}>Delete</button>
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
