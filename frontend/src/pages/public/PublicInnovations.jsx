import { useState, useEffect } from "react";
import { FaMagnifyingGlass, FaLightbulb, FaRocket, FaHandshake, FaArrowRight, FaCoins } from "react-icons/fa6";
import PublicHeader from "../../components/public/PublicHeader";
import PublicFooter from "../../components/public/PublicFooter";
import AuthGateModal from "../../components/public/AuthGateModal";
import apiClient from "../../api/apiClient";
import "./PublicPages.css";

export default function PublicInnovations() {
    const [innovations, setInnovations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [authModal, setAuthModal] = useState({ open: false, action: "" });

    useEffect(() => {
        setLoading(true);
        // Fetch projects & research marked for innovation / MSME
        apiClient.get("/api/projects")
            .then((res) => {
                const data = Array.isArray(res.data) ? res.data : [];
                setInnovations(data);
            })
            .catch(() => setInnovations([]))
            .finally(() => setLoading(false));
    }, []);

    const categories = ["ALL", "INNOVATION", "MSME", "RESEARCH", "CLIENT"];

    const filteredInnovations = innovations.filter((item) => {
        const matchesSearch = (item.title || "").toLowerCase().includes(search.toLowerCase()) ||
            (item.description || "").toLowerCase().includes(search.toLowerCase());
        
        const matchesCat = selectedCategory === "ALL" ||
            (item.category || "").toUpperCase().includes(selectedCategory) ||
            (item.projectType || "").toUpperCase().includes(selectedCategory);

        return matchesSearch && matchesCat;
    });

    const triggerAuth = (action) => {
        setAuthModal({ open: true, action });
    };

    return (
        <div className="public-page-wrapper">
            <PublicHeader />

            <section className="public-hero-section">
                <h1>Innovation & <span>MSME Hub</span></h1>
                <p>
                    Collaborate on cutting-edge student innovations, MSME industry challenges, startup prototypes, and research proposals.
                </p>
            </section>

            <div className="public-controls-section">
                <div className="public-controls-row">
                    <div className="public-search-container">
                        <FaMagnifyingGlass />
                        <input
                            type="text"
                            placeholder="Search innovation ideas, MSME proposals, technology domains..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="public-tabs-container">
                        {categories.map((c) => (
                            <button
                                key={c}
                                className={`public-tab-btn ${selectedCategory === c ? "active" : ""}`}
                                onClick={() => setSelectedCategory(c)}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="public-cards-grid">
                {loading ? (
                    <div className="public-empty-box">
                        <h3>Loading innovations...</h3>
                    </div>
                ) : filteredInnovations.length === 0 ? (
                    <div className="public-empty-box">
                        <h3>No innovations found</h3>
                        <p>Try searching for different terms or reset your filter selection.</p>
                    </div>
                ) : (
                    filteredInnovations.map((item) => (
                        <div key={item.id} className="public-theme-card">
                            <div>
                                <span className="public-card-tag tag-amber">
                                    <FaLightbulb /> {item.category || "INNOVATION"}
                                </span>

                                <h3 className="public-card-heading">{item.title}</h3>
                                <p className="public-card-body">{item.description}</p>
                            </div>

                            <div>
                                <div className="public-card-footer-meta">
                                    <span><FaRocket /> Posted by: {item.createdBy || item.postedByRole || "Innovator"}</span>
                                    {item.clientName && <span><FaCoins /> Industry Partner: {item.clientName}</span>}
                                </div>

                                <button
                                    className="public-red-action-btn"
                                    onClick={() => triggerAuth(`collaborate on innovation "${item.title}"`)}
                                >
                                    <FaHandshake /> Request Innovation Partnership <FaArrowRight />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <PublicFooter />

            <AuthGateModal
                isOpen={authModal.open}
                onClose={() => setAuthModal({ open: false, action: "" })}
                actionName={authModal.action}
            />
        </div>
    );
}
