import { Link } from "react-router-dom";
import {
    FaTrophy,
    FaBuildingColumns,
    FaFire,
    FaCalendarDays,
    FaHandshake,
    FaArrowRight,
    FaRightToBracket,
    FaUserPlus,
    FaLightbulb
} from "react-icons/fa6";
import PublicHeader from "../../components/public/PublicHeader";
import PublicFooter from "../../components/public/PublicFooter";
import "../Home.css";

export default function PublicFeed() {
    return (
        <div className="home-page">
            <PublicHeader />

            {/* ===== HERO SECTION (WHITE BACKGROUND, RED ACCENT WORD) ===== */}
            <section className="hero" style={{ minHeight: "360px", padding: "54px 5% 36px", background: "#ffffff", borderBottom: "1px solid #e3e3e3" }}>
                <div className="hero-content" style={{ width: "100%", maxWidth: "840px", margin: "0 auto", textAlign: "center" }}>
                    <h1 style={{ fontSize: "44px", color: "#111111", marginBottom: "18px" }}>
                        Updates & Innovation <span style={{ color: "#d90429" }}>Opportunities Feed</span>
                    </h1>
                    <p style={{ margin: "0 auto 20px auto", fontSize: "16.5px", color: "#68696c", maxWidth: "680px" }}>
                        A live feed for hackathons, project ideas, MSME schemes, IEEE events, and college & external opportunities linked to skills.
                    </p>
                </div>
            </section>

            {/* ===== UPDATES FEATURES ===== */}
            <section className="more-features-section">
                <h2 className="section-title">Updates Feed Features</h2>
                <p className="section-subtitle">
                    Discover national hackathons, government MSME schemes, and IEEE technical event calls.
                </p>

                <div className="more-feature-grid">
                    <div className="more-feature-card color-amber reveal">
                        <FaTrophy />
                        <h3>Hackathons & Competitions</h3>
                        <p>
                            University, national, and international hackathons linked to engineering skills. Submit team formation requests to participate together.
                        </p>
                    </div>

                    <div className="more-feature-card color-teal reveal">
                        <FaBuildingColumns />
                        <h3>MSME Grants & IEEE Events</h3>
                        <p>
                            College-level and external organization opportunities, including MSME R&D seed grants, IEEE conference paper calls, and workshops.
                        </p>
                    </div>

                    <div className="more-feature-card color-red reveal">
                        <FaFire />
                        <h3>Unique Upvote System</h3>
                        <p>
                            Upvotes enforce strict unique per-user tracking to surface top hackathons and high-priority industry opportunities.
                        </p>
                    </div>
                </div>
            </section>

            {/* ===== TREE-STRUCTURED OPPORTUNITY PIPELINE ===== */}
            <section className="how-section">
                <h2 className="section-title">Opportunity to Project Pipeline</h2>
                <p className="section-subtitle">
                    Visual workflow connecting events & grants directly to project development and research publications.
                </p>

                <div className="timeline">
                    <div className="timeline-spine" />

                    {/* Node 1 */}
                    <div className="timeline-item left color-amber">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">1</div>
                            <div className="step-icon"><FaCalendarDays /></div>
                            <h3>Opportunity Postings</h3>
                            <p>Hackathons, IEEE calls, and MSME seed grant announcements posted on the feed.</p>
                        </div>
                    </div>

                    {/* Node 2 */}
                    <div className="timeline-item right color-blue">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">2</div>
                            <div className="step-icon"><FaHandshake /></div>
                            <h3>Team Formation</h3>
                            <p>Interested students match complementary skills and form project teams to participate.</p>
                        </div>
                    </div>

                    {/* Node 3 */}
                    <div className="timeline-item left color-green">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">3</div>
                            <div className="step-icon"><FaLightbulb /></div>
                            <h3>Prototype & Submission</h3>
                            <p>Building real-world software prototypes for submission to grant committees or hackathon judges.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== GET STARTED CTA SECTION ===== */}
            <section className="cta-section">
                <h2>Get Started with Opportunities</h2>
                <p>
                    Log in or register to view active hackathon deadlines, upvote opportunities, or register your project team.
                </p>

                <div className="cta-buttons">
                    <Link to="/login">
                        <button className="register-btn ripple-btn" type="button" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.8rem 1.8rem", fontSize: "0.95rem" }}>
                            <FaRightToBracket /> Log In to Updates
                        </button>
                    </Link>
                    <Link to="/register">
                        <button className="login-btn ripple-btn" type="button" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.8rem 1.8rem", fontSize: "0.95rem", background: "transparent", border: "2px solid #111111", color: "#111111" }}>
                            <FaUserPlus /> Register Account <FaArrowRight />
                        </button>
                    </Link>
                </div>
            </section>

            <PublicFooter />
        </div>
    );
}
