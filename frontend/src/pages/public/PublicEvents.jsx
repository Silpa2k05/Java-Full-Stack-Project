import { useState, useEffect } from "react";
import { FaMagnifyingGlass, FaCalendarDays, FaLocationDot, FaTicket, FaArrowRight, FaBuildingColumns } from "react-icons/fa6";
import PublicHeader from "../../components/public/PublicHeader";
import PublicFooter from "../../components/public/PublicFooter";
import AuthGateModal from "../../components/public/AuthGateModal";
import apiClient from "../../api/apiClient";
import "./PublicPages.css";

export default function PublicEvents() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState("ALL");
    const [authModal, setAuthModal] = useState({ open: false, action: "" });

    useEffect(() => {
        setLoading(true);
        apiClient.get("/api/events")
            .then((res) => setEvents(Array.isArray(res.data) ? res.data : []))
            .catch(() => setEvents([]))
            .finally(() => setLoading(false));
    }, []);

    const eventTypes = ["ALL", "HACKATHON", "WORKSHOP", "WEBINAR", "COMPETITION", "CALL_FOR_PAPERS"];

    const filteredEvents = events.filter((ev) => {
        const matchesSearch = (ev.title || "").toLowerCase().includes(search.toLowerCase()) ||
            (ev.description || "").toLowerCase().includes(search.toLowerCase()) ||
            (ev.venue || "").toLowerCase().includes(search.toLowerCase());

        const matchesType = selectedType === "ALL" ||
            (ev.eventType || "").toUpperCase().includes(selectedType);

        return matchesSearch && matchesType;
    });

    const triggerAuth = (action) => {
        setAuthModal({ open: true, action });
    };

    return (
        <div className="public-page-wrapper">
            <PublicHeader />

            <section className="public-hero-section">
                <h1>Hackathons, Workshops & <span>Academic Events</span></h1>
                <p>
                    Stay updated with upcoming MITS hackathons, research symposiums, innovation expos, and workshops.
                    Log in to register or submit event entries.
                </p>
            </section>

            <div className="public-controls-section">
                <div className="public-controls-row">
                    <div className="public-search-container">
                        <FaMagnifyingGlass />
                        <input
                            type="text"
                            placeholder="Search event title, venue, hackathon..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="public-tabs-container">
                        {eventTypes.map((t) => (
                            <button
                                key={t}
                                className={`public-tab-btn ${selectedType === t ? "active" : ""}`}
                                onClick={() => setSelectedType(t)}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="public-cards-grid">
                {loading ? (
                    <div className="public-empty-box">
                        <h3>Loading events...</h3>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="public-empty-box">
                        <h3>No events scheduled right now</h3>
                        <p>Check back soon for new hackathons and college workshops.</p>
                    </div>
                ) : (
                    filteredEvents.map((ev) => (
                        <div key={ev.id} className="public-theme-card">
                            <div>
                                <span className="public-card-tag tag-purple">
                                    <FaCalendarDays /> {ev.eventType || "EVENT"}
                                </span>

                                <h3 className="public-card-heading">{ev.title}</h3>
                                <p className="public-card-body">{ev.description}</p>
                            </div>

                            <div>
                                <div className="public-card-footer-meta">
                                    <span><FaCalendarDays /> Date: {ev.eventDate || "TBA"}</span>
                                    <span><FaLocationDot /> Venue: {ev.venue || "MITS Campus / Online"}</span>
                                    {ev.organizer && <span><FaBuildingColumns /> Organizer: {ev.organizer}</span>}
                                </div>

                                <button
                                    className="public-red-action-btn"
                                    onClick={() => triggerAuth(`register for event "${ev.title}"`)}
                                >
                                    <FaTicket /> Register for Event <FaArrowRight />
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
