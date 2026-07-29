import { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaUserTag,
    FaBuilding,
    FaChalkboardTeacher,
    FaUserGraduate,
    FaHandshake,
    FaArrowLeft,
    FaCheck,
    FaCheckCircle,
    FaExclamationCircle,
    FaTimes
} from "react-icons/fa";

import { registerDepartment, registerStudent, registerFaculty, registerClient } from "../api/collegeApi";
import { getDepartments } from "../api/adminApi";
import campusImg from "../assets/mits-camp-1.png";
import mitsLogo from "../assets/mits-logo.png";
import "./Register.css";

const roleOptions = [
    {
        value: "department",
        label: "Department",
        description: "Department coordinator account.",
        icon: <FaBuilding />
    },
    {
        value: "faculty",
        label: "Faculty",
        description: "Faculty mentoring and project management.",
        icon: <FaChalkboardTeacher />
    },
    {
        value: "student",
        label: "Student",
        description: "Student project participation.",
        icon: <FaUserGraduate />
    },
    {
        value: "client",
        label: "Client",
        description: "Client project submission.",
        icon: <FaHandshake />
    }
];

const roleLabels = {
    college: "College",
    department: "Department",
    faculty: "Faculty",
    student: "Student",
    client: "Client"
};

/* ===================== TOAST SYSTEM ===================== */

function ToastContainer({ toasts, onClose }) {
    return (
        <div className="toast-container">
            {toasts.map((toast) => (
                <div key={toast.id} className={`toast toast-${toast.type}`}>
                    <span className="toast-icon">
                        {toast.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
                    </span>
                    <span className="toast-message">{toast.message}</span>
                    <button
                        type="button"
                        className="toast-close"
                        onClick={() => onClose(toast.id)}
                        aria-label="Close notification"
                    >
                        <FaTimes />
                    </button>
                </div>
            ))}
        </div>
    );
}

export default function Register() {
    const [step, setStep] = useState(1);
    const [role, setRole] = useState("student");
    const [departments, setDepartments] = useState([]);
    const [loadingDepartments, setLoadingDepartments] = useState(false);
    const [formData, setFormData] = useState({
        userId: "",
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
        departmentId: "",
        passingYear: "2026",
        about: "",
        clientTypeId: "1",
        agree: false
    });
    const [loading, setLoading] = useState(false);
    const [toasts, setToasts] = useState([]);
    const toastIdRef = useRef(0);
    const navigate = useNavigate();

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = "success") => {
        const id = ++toastIdRef.current;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => removeToast(id), 4000);
    }, [removeToast]);

    useEffect(() => {
        if (role !== "faculty" && role !== "student") {
            setDepartments([]);
            return;
        }

        const loadDepartments = async () => {
            setLoadingDepartments(true);
            try {
                const response = await getDepartments();
                setDepartments(response?.data || []);
            } catch {
                setDepartments([]);
            } finally {
                setLoadingDepartments(false);
            }
        };

        loadDepartments();
    }, [role]);

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const getIdPlaceholder = () => {
        switch (role) {
            case "college":
                return "College ID (e.g. COL001)";
            case "department":
                return "Department ID (e.g. DEPT_CSE)";
            case "faculty":
                return "Faculty ID (e.g. FAC501)";
            case "student":
                return "Student ID (e.g. STU101)";
            case "client":
                return "Client ID (e.g. CLT901)";
            default:
                return "User ID";
        }
    };

    const getNamePlaceholder = () => {
        switch (role) {
            case "college":
                return "College Name (e.g. MITS University)";
            case "department":
                return "Department Name (e.g. Computer Science)";
            case "client":
                return "Company/Client Name (e.g. TechCorp)";
            case "faculty":
                return "Full Name (e.g. Dr. Sarah Smith)";
            default:
                return "Full Name (e.g. John Doe)";
        }
    };

    const validateStep2 = () => {
        const { userId, name, email, mobile, password, confirmPassword, agree, departmentId } = formData;

        if (!userId || !name || !email || !mobile || !password || !confirmPassword) {
            showToast("Please fill all fields.", "error");
            return false;
        }

        if ((role === "student" || role === "faculty") && !email.endsWith("@mits.ac.in")) {
            showToast("Use your official @mits.ac.in email.", "error");
            return false;
        }

        if (password !== confirmPassword) {
            showToast("Passwords do not match.", "error");
            return false;
        }

        if (!agree) {
            showToast("Please accept the Terms & Conditions.", "error");
            return false;
        }

        if ((role === "faculty" || role === "student") && !departmentId) {
            showToast("Please select a department.", "error");
            return false;
        }

        return true;
    };

    const handleRoleSelect = (selectedRole) => {
        setRole(selectedRole);
        setFormData({
            userId: "",
            name: "",
            email: "",
            mobile: "",
            password: "",
            confirmPassword: "",
            departmentId: "",
            passingYear: "2026",
            about: "",
            clientTypeId: "1",
            agree: false
        });
        setStep(1);
    };

    const handleNextStep = () => {
        setStep(2);
    };

    const handleBack = () => {
        setStep(1);
    };

    const handleRegister = async () => {
        if (!validateStep2()) return;

        setLoading(true);

        try {
            if (role === "college") {
                showToast("College registration is not available from this portal yet. Please contact admin.", "error");
                setLoading(false);
                return;
            }

            if (role === "department") {
                await registerDepartment({
                    departmentId: formData.userId,
                    departmentName: formData.name,
                    email: formData.email,
                    mobileNumber: formData.mobile,
                    password: formData.password
                });
            } else if (role === "faculty") {
                await registerFaculty({
                    facultyId: formData.userId,
                    name: formData.name,
                    email: formData.email,
                    mobileNumber: formData.mobile,
                    password: formData.password,
                    departmentId: formData.departmentId
                });
            } else if (role === "student") {
                await registerStudent({
                    studentId: formData.userId,
                    name: formData.name,
                    email: formData.email,
                    mobileNumber: formData.mobile,
                    password: formData.password,
                    departmentId: formData.departmentId,
                    passingYear: Number(formData.passingYear),
                    about: formData.about || "Registered through the web portal"
                });
            } else if (role === "client") {
                await registerClient({
                    clientId: formData.userId,
                    name: formData.name,
                    email: formData.email,
                    mobileNumber: formData.mobile,
                    password: formData.password,
                    clientTypeId: Number(formData.clientTypeId),
                    about: formData.about || "Registered through the web portal"
                });
            }

            showToast("Registration successful. Please login.", "success");
            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            const errorMsg = typeof error?.response?.data === "string"
                ? error.response.data
                : (error?.response?.data?.message || error?.message || "Registration failed.");
            showToast(errorMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    const renderFields = () => (
        <>
            <div className="input-group">
                <label>User ID <span className="required">*</span></label>
                <div className="input-control">
                    <FaUser className="input-icon" />
                    <input
                        type="text"
                        placeholder={getIdPlaceholder()}
                        value={formData.userId}
                        onChange={(e) => updateField("userId", e.target.value)}
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Name <span className="required">*</span></label>
                <div className="input-control">
                    <FaUser className="input-icon" />
                    <input
                        type="text"
                        placeholder={getNamePlaceholder()}
                        value={formData.name}
                        onChange={(e) => updateField("name", e.target.value)}
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Email <span className="required">*</span></label>
                <div className="input-control">
                    <FaEnvelope className="input-icon" />
                    <input
                        type="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Mobile Number <span className="required">*</span></label>
                <div className="input-control">
                    <FaPhone className="input-icon" />
                    <input
                        type="tel"
                        placeholder="Mobile Number"
                        value={formData.mobile}
                        onChange={(e) => updateField("mobile", e.target.value)}
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Password <span className="required">*</span></label>
                <div className="input-control">
                    <FaLock className="input-icon" />
                    <input
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={(e) => updateField("password", e.target.value)}
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Confirm Password <span className="required">*</span></label>
                <div className="input-control">
                    <FaLock className="input-icon" />
                    <input
                        type="password"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={(e) => updateField("confirmPassword", e.target.value)}
                    />
                </div>
            </div>

            {(role === "faculty" || role === "student") && (
                <div className="input-group">
                    <label>Department <span className="required">*</span></label>
                    <div className="input-control">
                        <FaUserTag className="input-icon" />
                        <select
                            className="role-select"
                            value={formData.departmentId}
                            onChange={(e) => updateField("departmentId", e.target.value)}
                            disabled={loadingDepartments}
                        >
                            <option value="">Select department</option>
                            {departments.map((department) => (
                                <option key={department.id} value={department.departmentId || department.id}>
                                    {department.departmentName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {role === "student" && (
                <>
                    <div className="input-group">
                        <label>Passing Year</label>
                        <div className="input-control no-icon">
                            <input
                                type="number"
                                placeholder="Passing Year"
                                value={formData.passingYear}
                                onChange={(e) => updateField("passingYear", e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="input-group textarea-group">
                        <label>About</label>
                        <div className="input-control no-icon">
                            <textarea
                                placeholder="About"
                                rows={3}
                                value={formData.about}
                                onChange={(e) => updateField("about", e.target.value)}
                            />
                        </div>
                    </div>
                </>
            )}

            {role === "client" && (
                <>
                    <div className="input-group">
                        <label>Client Type</label>
                        <div className="input-control no-icon">
                            <select
                                className="role-select"
                                value={formData.clientTypeId}
                                onChange={(e) => updateField("clientTypeId", e.target.value)}
                            >
                                <option value="1">General Client</option>
                                <option value="2">Industry Partner</option>
                                <option value="3">Research Partner</option>
                            </select>
                        </div>
                    </div>
                    <div className="input-group textarea-group">
                        <label>About your organization</label>
                        <div className="input-control no-icon">
                            <textarea
                                placeholder="About your organization"
                                rows={3}
                                value={formData.about}
                                onChange={(e) => updateField("about", e.target.value)}
                            />
                        </div>
                    </div>
                </>
            )}
        </>
    );

    return (
        <div className="register-page">

            <ToastContainer toasts={toasts} onClose={removeToast} />

            <div className="register-left">
                <img src={campusImg} alt="MITS Campus" className="campus-img" />
                <div className="register-left-overlay">
                    <h2>
                        Madanapalle Institute of
                        <br />
                        Technology and Sciences
                        <br />
                        Madanapalle
                    </h2>
                </div>
            </div>

            <div className="register-right">
                <div className="register-form-wrap">

                    <div className="register-logo-circle">
                        <img src={mitsLogo} alt="MITS Logo" />
                    </div>

                    {/* ===== STEP PROGRESS BAR ===== */}
                    <div className="stepper" aria-label="Registration progress">
                        <div className="stepper-item">
                            <div className={`stepper-circle ${step >= 1 ? "active" : ""} ${step > 1 ? "done" : ""}`}>
                                {step > 1 ? <FaCheck /> : "1"}
                            </div>
                            <span className="stepper-text">Select Role</span>
                        </div>

                        <div className={`stepper-line ${step > 1 ? "filled" : ""}`} />

                        <div className="stepper-item">
                            <div className={`stepper-circle ${step >= 2 ? "active" : ""}`}>
                                2
                            </div>
                            <span className="stepper-text">Your Details</span>
                        </div>
                    </div>

                    <div className="register-header">
                        <h2>{step === 1 ? "Select your role" : `Register as ${roleLabels[role]}`}</h2>
                        <p>{step === 1 ? "Choose the role that matches your account type." : "Complete your details below."}</p>
                    </div>

                    {step === 1 ? (
                        <div className="reg-role-grid">
                            {roleOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`reg-role-card ${role === option.value ? "selected" : ""}`}
                                    onClick={() => handleRoleSelect(option.value)}
                                >
                                    <div className="reg-role-icon">{option.icon}</div>
                                    <div className="reg-role-text">
                                        <h3>{option.label}</h3>
                                        <p>{option.description}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="register-step-2">
                            {renderFields()}
                            <div className="terms">
                                <input
                                    type="checkbox"
                                    checked={formData.agree}
                                    onChange={(e) => updateField("agree", e.target.checked)}
                                />
                                <span>I agree to the Terms &amp; Conditions and Privacy Policy.</span>
                            </div>
                            <div className="step-actions">
                                <button type="button" className="secondary-button" onClick={handleBack}>
                                    <FaArrowLeft /> Back
                                </button>
                                <button type="button" className="primary-button" onClick={handleRegister} disabled={loading}>
                                    {loading ? "Creating Account..." : "Create Account"}
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 1 && (
                        <button type="button" className="continue-button" onClick={handleNextStep}>
                            Continue
                        </button>
                    )}

                    <div className="bottom-link">
                        Already have an account?
                        <Link to="/login">Sign In</Link>
                    </div>

                </div>
            </div>

        </div>
    );
}