import "./Sidebar.css";
import {
    FaTachometerAlt,
    FaUserGraduate,
    FaChalkboardTeacher,
    FaProjectDiagram,
    FaBuilding,
    FaComments,
    FaTrophy,
    FaBell,
    FaKey
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Sidebar({ sidebarOpen, toggleSidebar }) {
    const role = (localStorage.getItem("userRole") || "").toLowerCase();

    const isDepartment = role.includes("department");
    const isStudent = role.includes("student");
    const isFaculty = role.includes("faculty");
    const isClient = role.includes("client");

    const collegeMenus = [
        { name: "Dashboard", path: "/college/dashboard", icon: <FaTachometerAlt /> },
        { name: "Departments", path: "/college/departments", icon: <FaBuilding /> },
        { name: "Faculty", path: "/college/faculty", icon: <FaChalkboardTeacher /> },
        { name: "Students", path: "/college/students", icon: <FaUserGraduate /> },
        { name: "Clients", path: "/college/clients", icon: <FaBuilding /> },
        { name: "Projects & Teammates", path: "/projects", icon: <FaProjectDiagram /> },
        { name: "Social Feed", path: "/feed", icon: <FaComments /> },
        { name: "Research & Hackathons", path: "/research-events", icon: <FaTrophy /> },
        { name: "Notifications", path: "/notifications", icon: <FaBell /> },
        { name: "Change Password", path: "/change-password", icon: <FaKey /> }
    ];

    const departmentMenus = [
        { name: "Dashboard", path: "/department/dashboard", icon: <FaTachometerAlt /> },
        { name: "Faculty", path: "/department/faculty", icon: <FaChalkboardTeacher /> },
        { name: "Students", path: "/department/students", icon: <FaUserGraduate /> },
        { name: "Projects & Teammates", path: "/projects", icon: <FaProjectDiagram /> },
        { name: "Social Feed", path: "/feed", icon: <FaComments /> },
        { name: "Research & Hackathons", path: "/research-events", icon: <FaTrophy /> },
        { name: "Notifications", path: "/notifications", icon: <FaBell /> },
        { name: "Change Password", path: "/change-password", icon: <FaKey /> }
    ];

    const studentMenus = [
        { name: "Dashboard", path: "/student/dashboard", icon: <FaTachometerAlt /> },
        { name: "Projects & Teammates", path: "/projects", icon: <FaProjectDiagram /> },
        { name: "Social Feed", path: "/feed", icon: <FaComments /> },
        { name: "Research & Hackathons", path: "/research-events", icon: <FaTrophy /> },
        { name: "Notifications", path: "/notifications", icon: <FaBell /> },
        { name: "Change Password", path: "/change-password", icon: <FaKey /> }
    ];

    const facultyMenus = [
        { name: "Dashboard", path: "/faculty/dashboard", icon: <FaTachometerAlt /> },
        { name: "Projects & Teammates", path: "/projects", icon: <FaProjectDiagram /> },
        { name: "Social Feed", path: "/feed", icon: <FaComments /> },
        { name: "Research & Hackathons", path: "/research-events", icon: <FaTrophy /> },
        { name: "Notifications", path: "/notifications", icon: <FaBell /> },
        { name: "Change Password", path: "/change-password", icon: <FaKey /> }
    ];

    const clientMenus = [
        { name: "Dashboard", path: "/client/dashboard", icon: <FaTachometerAlt /> },
        { name: "Projects & Requirements", path: "/projects", icon: <FaProjectDiagram /> },
        { name: "Social Feed", path: "/feed", icon: <FaComments /> },
        { name: "Notifications", path: "/notifications", icon: <FaBell /> },
        { name: "Change Password", path: "/change-password", icon: <FaKey /> }
    ];

    const menus = isDepartment
        ? departmentMenus
        : isStudent
        ? studentMenus
        : isFaculty
        ? facultyMenus
        : isClient
        ? clientMenus
        : collegeMenus;

    const portalLabel = isDepartment
        ? "DEPT PORTAL"
        : isStudent
        ? "STUDENT PORTAL"
        : isFaculty
        ? "FACULTY PORTAL"
        : isClient
        ? "CLIENT PORTAL"
        : "COLLEGE ADMIN";

    return (
        <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
            <div className="sidebar-logo">{portalLabel}</div>
            <nav>
                {menus.map((menu) => (
                    <NavLink
                        key={menu.name}
                        to={menu.path}
                        className={({ isActive }) => (isActive ? "menu active" : "menu")}
                    >
                        <span className="icon">{menu.icon}</span>
                        <span>{menu.name}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}