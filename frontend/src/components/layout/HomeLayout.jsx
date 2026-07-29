import { Outlet } from "react-router-dom";
import PublicHeader from "../public/PublicHeader";
import PublicFooter from "../public/PublicFooter";

export default function HomeLayout() {
    return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fafafa" }}>
            <PublicHeader />
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>
            <PublicFooter />
        </div>
    );
}
