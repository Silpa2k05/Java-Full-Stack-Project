import { Link } from "react-router-dom";
import {
    FaMicroscope,
    FaBookOpen,
    FaUserGraduate,
    FaDiagramProject,
    FaUserTie,
    FaUserGroup,
    FaBuildingColumns,
    FaAward,
    FaLock,
    FaClock,
    FaTag,
    FaArrowRight,
    FaRightToBracket,
    FaUserPlus
} from "react-icons/fa6";
import PublicHeader from "../../components/public/PublicHeader";
import PublicFooter from "../../components/public/PublicFooter";
import "../Home.css";

export default function PublicResearch() {
    return (
        <div className="home-page">
            <PublicHeader />

            {/* ===== HERO SECTION (WHITE BACKGROUND, RED ACCENT WORD) ===== */}
            <section className="hero" style={{ minHeight: "360px", padding: "54px 5% 36px", background: "#ffffff", borderBottom: "1px solid #e3e3e3" }}>
                <div className="hero-content" style={{ width: "100%", maxWidth: "840px", margin: "0 auto", textAlign: "center" }}>
                    <h1 style={{ fontSize: "44px", color: "#111111", marginBottom: "18px" }}>
                        Research & Academic <span style={{ color: "#d90429" }}>Publications Hub</span>
                    </h1>
                    <p style={{ margin: "0 auto 20px auto", fontSize: "16.5px", color: "#68696c", maxWidth: "680px" }}>
                        Discover academic research papers, journal publications, and faculty-guided research collaboration opportunities in one place.
                    </p>
                </div>
            </section>

            {/* ===== RESEARCH FEATURES ===== */}
            <section className="more-features-section">
                <h2 className="section-title">Research Module Features</h2>
                <p className="section-subtitle">
                    Discover how students and faculty publish papers, share abstracts, and collaborate on cutting-edge research.
                </p>

                <div className="more-feature-grid">
                    <div className="more-feature-card color-blue reveal">
                        <FaMicroscope />
                        <h3>Centralized Paper Repository</h3>
                        <p>
                            Past research and journal publications by faculty and senior researchers are discoverable in a single searchable repository.
                        </p>
                    </div>

                    <div className="more-feature-card color-amber reveal">
                        <FaUserGraduate />
                        <h3>Guidance for Student Researchers</h3>
                        <p>
                            Clear roadmap for junior students on how to start academic research, write abstracts, and publish in reputable journals.
                        </p>
                    </div>

                    <div className="more-feature-card color-green reveal">
                        <FaBookOpen />
                        <h3>Faculty Collaboration Posts</h3>
                        <p>
                            Faculty members post research openings detailing topics and domain skills for interested student researchers to apply.
                        </p>
                    </div>
                </div>
            </section>

            {/* ===== TREE-STRUCTURED RESEARCH CONNECTIONS ===== */}
            <section className="how-section">
                <h2 className="section-title">Research Partnership Connections</h2>
                <p className="section-subtitle">
                    Visual tree network connecting student researchers and faculty advisors.
                </p>

                <div className="timeline">
                    <div className="timeline-spine" />

                    {/* Node 1 */}
                    <div className="timeline-item left color-blue">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">1</div>
                            <div className="step-icon"><FaUserTie /></div>
                            <h3>Student ↔ Faculty Mentor</h3>
                            <p>One-on-one guided research paper authoring and journal submission under faculty mentorship.</p>
                        </div>
                    </div>

                    {/* Node 2 */}
                    <div className="timeline-item right color-purple">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">2</div>
                            <div className="step-icon"><FaUserGroup /></div>
                            <h3>Students ↔ Faculty Advisor</h3>
                            <p>Multi-student research teams executing experimental studies directed by senior faculty advisors.</p>
                        </div>
                    </div>

                    {/* Node 3 */}
                    <div className="timeline-item left color-green">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">3</div>
                            <div className="step-icon"><FaBuildingColumns /></div>
                            <h3>Faculty ↔ Faculty R&D</h3>
                            <p>Inter-departmental and joint-faculty research publications across engineering disciplines.</p>
                        </div>
                    </div>

                    {/* Node 4 */}
                    <div className="timeline-item right color-amber">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">4</div>
                            <div className="step-icon"><FaDiagramProject /></div>
                            <h3>Faculties ↔ Research Consortium</h3>
                            <p>Multi-institutional academic consortium publications and joint patent filings.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== ACCESS CONTROL & VERIFICATION ===== */}
            <section className="roles-section">
                <h2 className="section-title">Access Rules & Badges</h2>
                <p className="section-subtitle">
                    Automated 24-hour access expiration and co-author verification badges.
                </p>

                <div className="roles-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    <div className="role-card color-blue reveal">
                        <FaLock />
                        <h3>Public vs Private Papers</h3>
                        <p>Public papers display abstract and DOI links instantly. Private papers require an access request.</p>
                    </div>

                    <div className="role-card color-amber reveal">
                        <FaClock />
                        <h3>24-Hour Expiry Rule</h3>
                        <p>Unanswered research access requests expire after 24 hours, allowing updated re-requests.</p>
                    </div>

                    <div className="role-card color-green reveal">
                        <FaAward />
                        <h3>Verified Co-Author Badge</h3>
                        <p>Post authors tag co-researchers upon publication, awarding Verified Contribution badges upon review.</p>
                    </div>
                </div>
            </section>

            {/* ===== GET STARTED CTA SECTION ===== */}
            <section className="cta-section">
                <h2>Get Started with Research</h2>
                <p>
                    Log in or register to read full research papers, submit collaboration applications to faculty mentors, or publish your own work.
                </p>

                <div className="cta-buttons">
                    <Link to="/login">
                        <button className="register-btn ripple-btn" type="button" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.8rem 1.8rem", fontSize: "0.95rem" }}>
                            <FaRightToBracket /> Log In to Research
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
