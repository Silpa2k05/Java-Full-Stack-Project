import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import Projects from "./pages/Projects";
import Notifications from "./pages/Notifications";
import FacultyDashboard from "./pages/FacultyDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import PublicPortfolio from "./pages/PublicPortfolio";
import SocialFeed from "./pages/SocialFeed";
import ResearchAndEvents from "./pages/ResearchAndEvents";

import PublicProjects from "./pages/public/PublicProjects";
import PublicResearch from "./pages/public/PublicResearch";
import PublicFeed from "./pages/public/PublicFeed";
import PublicInnovations from "./pages/public/PublicInnovations";
import PublicEvents from "./pages/public/PublicEvents";
import PublicMentors from "./pages/public/PublicMentors";

import CollegeLayout from "./components/college/layouts/CollegeLayout";
import HomeLayout from "./components/layout/HomeLayout";
import ProtectedLayout from "./components/ProtectedLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/college/Dashboard";
import Departments from "./pages/college/Departments";
import Students from "./pages/college/Students";
import Faculty from "./pages/college/Faculty";
import Clients from "./pages/college/Clients";

import DepartmentDashboard from "./pages/department/DepartmentDashboard";
import DepartmentFaculty from "./pages/department/DepartmentFaculty";
import DepartmentStudents from "./pages/department/DepartmentStudents";

export default function App() {

    return (

        <Routes>

            {/* Home + Authentication + Public Showcase Pages */}

            <Route path="/" element={<Home />} />
            <Route path="/explore-projects" element={<PublicProjects />} />
            <Route path="/explore-research" element={<PublicResearch />} />
            <Route path="/explore-feed" element={<PublicFeed />} />
            <Route path="/explore-innovations" element={<PublicInnovations />} />
            <Route path="/explore-events" element={<PublicEvents />} />
            <Route path="/find-mentors" element={<PublicMentors />} />

            <Route
                path="/p/:userRole/:userId"
                element={<PublicPortfolio />}
            />

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/forgot-password"
                element={<ForgotPassword />}
            />

            {/* College Module */}

            <Route
                path="/college"
                element={<CollegeLayout />}
            >

                <Route
                    index
                    element={<Navigate to="dashboard" replace />}
                />

                <Route
                    path="dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="departments"
                    element={
                        <ProtectedRoute>
                            <Departments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="students"
                    element={
                        <ProtectedRoute>
                            <Students />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="faculty"
                    element={
                        <ProtectedRoute>
                            <Faculty />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="clients"
                    element={
                        <ProtectedRoute>
                            <Clients />
                        </ProtectedRoute>
                    }
                />

                {/*
                <Route
                    path="projects"
                    element={<Projects />}
                />

                <Route
                    path="reports"
                    element={<Reports />}
                />

                <Route
                    path="settings"
                    element={<Settings />}
                />
                */}

            </Route>

            {/* Department Module */}
            <Route path="/department" element={<CollegeLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<ProtectedRoute><DepartmentDashboard /></ProtectedRoute>} />
                <Route path="faculty" element={<ProtectedRoute><DepartmentFaculty /></ProtectedRoute>} />
                <Route path="students" element={<ProtectedRoute><DepartmentStudents /></ProtectedRoute>} />
            </Route>

            {/* Main Unified Application Routes wrapped in HomeLayout (Header & Footer) */}
            <Route element={<HomeLayout />}>
                <Route path="/profile/:userRole/:userId" element={<PublicPortfolio />} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
                <Route path="/feed" element={<ProtectedRoute><SocialFeed /></ProtectedRoute>} />
                <Route path="/research-events" element={<ProtectedRoute><ResearchAndEvents /></ProtectedRoute>} />
                <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
            </Route>

            {/* 404 */}

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>

    );

}