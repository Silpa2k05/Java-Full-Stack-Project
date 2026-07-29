import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa";

import { login } from "../api/authApi";
import campusImg from "../assets/mits-camp-1.png";
import mitsLogo from "../assets/mits-logo.png";
import "./Login.css";

export default function Login() {

    const [role, setRole] = useState("college");
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async () => {

        if (!userId.trim() || !password.trim()) {
            alert("Please enter User ID and Password");
            return;
        }

        setLoading(true);

        try {

            const response = await login({
                role: role === "college" ? "college" : role.toUpperCase(),
                username: userId,
                password
            });

            const inputId = String(userId || "").trim();
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("userRole", (response.data.userRole || response.data.role || role).toUpperCase());
            localStorage.setItem("username", inputId);
            localStorage.setItem("userLoginId", inputId);
            localStorage.setItem("userId", String(response.data.userId || response.data.id || inputId));
            localStorage.setItem("userDomainId", String(response.data.domainId || response.data.departmentId || inputId));
            localStorage.setItem("departmentId", String(response.data.departmentId || response.data.domainId || inputId));
            localStorage.setItem("userName", response.data.name || response.data.displayName || inputId);
            localStorage.setItem("userEmail", response.data.email || "");

            const normalizedRole = (response.data.role || "").toLowerCase();

            switch (normalizedRole) {
                case "role_college":
                case "college":
                    navigate("/college/dashboard");
                    break;
                case "role_department":
                case "department":
                    navigate("/department/dashboard");
                    break;
                case "role_faculty":
                case "faculty":
                case "role_student":
                case "student":
                case "role_client":
                case "client":
                    navigate("/");
                    break;
                default:
                    navigate("/");
            }

        } catch {

            alert("Invalid User ID or Password");

        } finally {

            setLoading(false);

        }

    };

    const getPlaceholder = () => {

        switch (role) {
            case "college":
                return "College ID / Email";
            case "department":
                return "Dept ID / Email";
            case "faculty":
                return "Faculty ID / Email";
            case "student":
                return "Student ID / Email";
            case "client":
                return "Client ID / Email";
            default:
                return "User ID / Email";
        }

    };

    return (

        <div className="login-page">

            <div className="login-left">
                <img src={campusImg} alt="MITS Campus" className="campus-img" />
                <div className="login-left-overlay">
                    <h2>
                        Madanapalle Institute of
                        <br />
                        Technology and Sciences
                        <br />
                        Madanapalle
                    </h2>
                </div>
            </div>

            <div className="login-right">

                <div className="login-form-wrap">

                    <div className="login-logo-circle">
                        <img src={mitsLogo} alt="MITS Logo" />
                    </div>

                    <h2>Welcome Back</h2>
                    <p>Sign in to continue</p>

                    <div className="input-row">

                        <div className="input-group role-field">
                            <label htmlFor="role">Role</label>
                            <div className="input-control">
                                <select
                                    id="role"
                                    className="role-select"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="college">College</option>
                                    <option value="department">Department</option>
                                    <option value="faculty">Faculty</option>
                                    <option value="student">Student</option>
                                    <option value="client">Client</option>
                                </select>
                            </div>
                        </div>

                        <div className="input-group userid-field">
                            <label htmlFor="userId">User ID <span className="required">*</span></label>
                            <div className="input-control">
                                <FaUser className="input-icon" />
                                <input
                                    id="userId"
                                    type="text"
                                    placeholder={getPlaceholder()}
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password <span className="required">*</span></label>
                        <div className="input-control">
                            <FaLock className="input-icon" />
                            <input
                                id="password"
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <button onClick={handleLogin} disabled={loading}>
                        {loading ? "Signing In..." : "Login"}
                    </button>

                    <div className="login-links">
                        <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
                        <Link to="/register" className="create-link">Create New Account</Link>
                    </div>

                </div>

            </div>

        </div>

    );

}