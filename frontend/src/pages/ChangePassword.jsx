import { useState } from "react";
import { changePassword } from "../api/userApi";
import "./SimplePage.css";

export default function ChangePassword() {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const role = localStorage.getItem("userRole") || "";
    const roleLabel = role.replace(/^ROLE_/, "") || "Account";

    const handleSubmit = async () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            setError("Please complete all fields.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("New passwords must match.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            await changePassword(role, { oldPassword, newPassword });
            alert("Password updated successfully.");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(err?.response?.data || "Password update failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="simple-page">
            <div className="card">
                <h1>Change Password</h1>
                <p>Update your password for the {roleLabel} account.</p>
                {error && <div className="error-message">{error}</div>}
                <div className="form-row">
                    <label>Old Password</label>
                    <input
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                    />
                </div>
                <div className="form-row">
                    <label>New Password</label>
                    <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>
                <div className="form-row">
                    <label>Confirm Password</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>
                <button onClick={handleSubmit} disabled={loading}>
                    {loading ? "Updating..." : "Update Password"}
                </button>
            </div>
        </div>
    );
}
