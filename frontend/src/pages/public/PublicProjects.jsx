import { Link } from "react-router-dom";
import {
    FaGraduationCap,
    FaUser,
    FaUsers,
    FaDiagramProject,
    FaBuilding,
    FaLightbulb,
    FaUserGroup,
    FaUserTie,
    FaPeopleGroup,
    FaHandshake,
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

export default function PublicProjects() {
    return (
        <div className="home-page">
            <PublicHeader />

            {/* ===== HERO SECTION (WHITE BACKGROUND, RED ACCENT WORD) ===== */}
            <section className="hero" style={{ minHeight: "360px", padding: "54px 5% 36px", background: "#ffffff", borderBottom: "1px solid #e3e3e3" }}>
                <div className="hero-content" style={{ width: "100%", maxWidth: "840px", margin: "0 auto", textAlign: "center" }}>
                    <h1 style={{ fontSize: "44px", color: "#111111", marginBottom: "18px" }}>
                        College & Industry <span style={{ color: "#d90429" }}>Projects Hub</span>
                    </h1>
                    <p style={{ margin: "0 auto 20px auto", fontSize: "16.5px", color: "#68696c", maxWidth: "680px" }}>
                        A single platform where students, seniors, faculty, and local clients discover, contribute, and collaborate on projects with proper access control and verified badges.
                    </p>
                </div>
            </section>

            {/* ===== 5 CORE CATEGORIES & FEATURES ===== */}
            <section className="more-features-section">
                <h2 className="section-title">Project Categories & Features</h2>
                <p className="section-subtitle">
                    Explore why this module exists and how five distinct project categories structure academic work.
                </p>

                <div className="more-feature-grid">
                    <div className="more-feature-card color-amber reveal">
                        <FaGraduationCap />
                        <h3>Senior Projects Showcase</h3>
                        <p>
                            Department showcase of past students' completed capstone work. Junior students discover features built by seniors and review project documentation.
                        </p>
                    </div>

                    <div className="more-feature-card color-blue reveal">
                        <FaUser />
                        <h3>Contributed Projects</h3>
                        <p>
                            Single-person completed projects posted directly by students or faculty to showcase independent research and development.
                        </p>
                    </div>

                    <div className="more-feature-card color-green reveal">
                        <FaUsers />
                        <h3>Skill-Request Posts</h3>
                        <p>
                            Students post project ideas along with required skill sets (Frontend, Cloud, IoT, ML) to find complementary teammates.
                        </p>
                    </div>

                    <div className="more-feature-card color-purple reveal">
                        <FaDiagramProject />
                        <h3>Collaboration Projects</h3>
                        <p>
                            Projects built together by multi-person teams, eligible for contributor tagging and verified role badge awards upon completion.
                        </p>
                    </div>

                    <div className="more-feature-card color-teal reveal">
                        <FaBuilding />
                        <h3>Client Projects</h3>
                        <p>
                            Real-world software requests from local shops, schools, and small service providers — featuring paid stipends or internships.
                        </p>
                    </div>

                    <div className="more-feature-card color-red reveal">
                        <FaLightbulb />
                        <h3>Complementary Skill Finder</h3>
                        <p>
                            Find peers with matching skills to turn ambitious project concepts into fully functional engineering software.
                        </p>
                    </div>
                </div>
            </section>

            {/* ===== TREE-STRUCTURED COLLABORATION CONNECTIONS ===== */}
            <section className="how-section">
                <h2 className="section-title">Collaboration Tree Connections</h2>
                <p className="section-subtitle">
                    Visual tree network supporting structured "who worked with whom" contributor relationships.
                </p>

                <div className="timeline">
                    <div className="timeline-spine" />

                    {/* Node 1 */}
                    <div className="timeline-item left color-blue">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">1</div>
                            <div className="step-icon"><FaUserGroup /></div>
                            <h3>Student ↔ Student Collaboration</h3>
                            <p>Peer-to-peer teammate matching for multi-disciplinary coursework and capstone projects.</p>
                        </div>
                    </div>

                    {/* Node 2 */}
                    <div className="timeline-item right color-green">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">2</div>
                            <div className="step-icon"><FaUserTie /></div>
                            <h3>Student ↔ Faculty Mentorship</h3>
                            <p>Individual student engineering projects guided and reviewed by department faculty mentors.</p>
                        </div>
                    </div>

                    {/* Node 3 */}
                    <div className="timeline-item left color-purple">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">3</div>
                            <div className="step-icon"><FaBuilding /></div>
                            <h3>Student ↔ Client Partnership</h3>
                            <p>Direct software solution development for local shops, schools, and commercial businesses.</p>
                        </div>
                    </div>

                    {/* Node 4 */}
                    <div className="timeline-item right color-amber">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">4</div>
                            <div className="step-icon"><FaPeopleGroup /></div>
                            <h3>Students ↔ Faculty Team</h3>
                            <p>Multi-student team capstone projects supervised by senior faculty advisors.</p>
                        </div>
                    </div>

                    {/* Node 5 */}
                    <div className="timeline-item left color-teal">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">5</div>
                            <div className="step-icon"><FaHandshake /></div>
                            <h3>Students ↔ Client Enterprise</h3>
                            <p>Student development teams executing sponsored real-world commercial software requirements.</p>
                        </div>
                    </div>

                    {/* Node 6 */}
                    <div className="timeline-item right color-red">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">6</div>
                            <div className="step-icon"><FaBuildingColumns /></div>
                            <h3>Students ↔ Department ↔ Client</h3>
                            <p>Tri-party collaboration sponsored by academic departments and external industry clients.</p>
                        </div>
                    </div>

                    {/* Node 7 */}
                    <div className="timeline-item left color-blue">
                        <div className="timeline-node" />
                        <div className="step reveal">
                            <div className="step-number">7</div>
                            <div className="step-icon"><FaAward /></div>
                            <h3>Students ↔ College Institution</h3>
                            <p>Institution-wide flagship innovation projects supported across all engineering departments.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== ACCESS CONTROL & VERIFICATION FLOW ===== */}
            <section className="roles-section">
                <h2 className="section-title">Access Control & Verified Badges</h2>
                <p className="section-subtitle">
                    Automated 24-hour access expiration, re-request loops, and role-specific verification badge awards.
                </p>

                <div className="roles-grid">
                    <div className="role-card color-blue reveal">
                        <FaLock />
                        <h3>Public vs Private Rules</h3>
                        <p>Public projects display code and docs instantly. Private projects require submitting an explicit access request.</p>
                    </div>

                    <div className="role-card color-amber reveal">
                        <FaClock />
                        <h3>24-Hour Expiry Rule</h3>
                        <p>Unanswered access requests automatically expire after 24 hours, freeing requesters to send updated requests.</p>
                    </div>

                    <div className="role-card color-purple reveal">
                        <FaTag />
                        <h3>Contributor Tagging</h3>
                        <p>Project owners tag actual contributors upon completion, granting them special view access bypassing private locks.</p>
                    </div>

                    <div className="role-card color-green reveal">
                        <FaAward />
                        <h3>Role-Level Badges</h3>
                        <p>Earn Faculty-Verified, Verified Contribution, Verified Client Project, and Department-Verified profile badges.</p>
                    </div>
                </div>
            </section>

            {/* ===== GET STARTED CTA SECTION ===== */}
            <section className="cta-section">
                <h2>Get Started with Projects</h2>
                <p>
                    Log in or create a free account to browse live project codebases, submit collaboration requests, or publish completed capstones.
                </p>

                <div className="cta-buttons">
                    <Link to="/login">
                        <button className="register-btn ripple-btn" type="button" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.8rem 1.8rem", fontSize: "0.95rem" }}>
                            <FaRightToBracket /> Log In to Projects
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