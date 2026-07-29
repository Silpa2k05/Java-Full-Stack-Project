import TopNavbar from "./layout/TopNavbar";
import "./ProtectedLayout.css";

export default function ProtectedLayout({ children }) {
    return (
        <div className="protected-layout">
            <TopNavbar />
            <main className="protected-content" style={{ padding: "1.5rem 2rem", maxWidth: "1280px", margin: "0 auto", width: "100%" }}>
                {children}
            </main>
        </div>
    );
}
