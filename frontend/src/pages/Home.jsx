import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/public/PublicHeader";
import {
    FaLightbulb,
    FaUserTie,
    FaPeopleGroup,
    FaHandHoldingDollar,
    FaMagnifyingGlass,
    FaArrowRight,
    FaUser,
    FaFileCircleCheck,
    FaHandshake,
    FaRocket,
    FaBars,
    FaXmark,
    FaAward,
    FaComments,
    FaChartLine,
    FaShieldHalved,
    FaCalendarDays,
    FaBookOpen,
    FaGraduationCap,
    FaBuilding,
    FaLocationDot,
    FaPhone,
    FaEnvelope
} from "react-icons/fa6";
import mitsLogo from "../assets/mits-logo.png";
import spLogo from "../assets/logo.png";
import "./Home.css";

function addRipple(e) {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "ripple-span";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
}

export default function Home() {
    const [search, setSearch] = useState("");

    useEffect(() => {
        const revealTargets = document.querySelectorAll(
            ".feature-card, .step, .section-title, .more-feature-card, .role-card"
        );

        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        const siblingIndex = Array.from(el.parentElement.children).indexOf(el);
                        el.style.animationDelay = `${siblingIndex * 0.06}s`;
                        el.classList.add("reveal");
                        revealObserver.unobserve(el);
                    }
                });
            },
            { threshold: 0.2 }
        );

        revealTargets.forEach((el) => revealObserver.observe(el));
        return () => revealObserver.disconnect();
    }, []);

    return (
        <div className="home-page">
            <PublicHeader />

            {/* ===== HERO SECTION ===== */}
            <section className="hero">
                <div className="hero-content">
                    <h1>
                        Turn Your Ideas
                        <br />
                        Into <span style={{ color: "#d90429" }}>Real Innovations</span>
                    </h1>

                    <p>
                        Discover project ideas, connect with mentors,
                        build teams, collaborate on research, and bring
                        your academic innovations to life.
                    </p>

                    <div className="search-box">
                        <FaMagnifyingGlass />
                        <input
                            type="text"
                            placeholder="Search project ideas, technologies, mentors..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <Link to={`/explore-projects?q=${encodeURIComponent(search)}`}>
                            <button type="button">Search</button>
                        </Link>
                    </div>

                    <div className="hero-buttons">
                        <Link to="/explore-projects" style={{ textDecoration: "none" }}>
                            <button className="explore-btn ripple-btn" onClick={addRipple} type="button">
                                Explore Projects <FaArrowRight />
                            </button>
                        </Link>
                        <Link to="/find-mentors" style={{ textDecoration: "none" }}>
                            <button className="mentor-btn ripple-btn" onClick={addRipple} type="button">
                                Find a Mentor <FaUser />
                            </button>
                        </Link>
                    </div>
                </div>

                <div className="hero-logo">
                    <img src={spLogo} alt="Student Project and Innovation Portal" />
                </div>
            </section>

            {/* ===== STATS BAR ===== */}
            <div className="stats-bar">
                <div className="stat-item">
                    <div className="stat-number">500+</div>
                    <div className="stat-label">Active Projects</div>
                </div>
                <div className="stat-item">
                    <div className="stat-number">200+</div>
                    <div className="stat-label">Faculty Mentors</div>
                </div>
                <div className="stat-item">
                    <div className="stat-number">1200+</div>
                    <div className="stat-label">Students</div>
                </div>
                <div className="stat-item">
                    <div className="stat-number">50+</div>
                    <div className="stat-label">Client Organizations</div>
                </div>
            </div>

            {/* ===== FEATURE CARDS ===== */}
            <section className="features-wrapper">
                <h2 className="section-title">Core Features</h2>
                <div className="feature-container">
                    <div className="feature-card color-amber">
                        <div className="feature-icon"><FaLightbulb /></div>
                        <div>
                            <h3>Project Ideas</h3>
                            <p>Find beginner-friendly and advanced project ideas across various domains.</p>
                        </div>
                    </div>

                    <div className="feature-card color-blue">
                        <div className="feature-icon"><FaUserTie /></div>
                        <div>
                            <h3>Find Mentors</h3>
                            <p>Connect with experienced mentors, developers, researchers, and professionals.</p>
                        </div>
                    </div>

                    <div className="feature-card color-green">
                        <div className="feature-icon"><FaPeopleGroup /></div>
                        <div>
                            <h3>Build Teams</h3>
                            <p>Find students with different skills and collaborate on innovative projects.</p>
                        </div>
                    </div>

                    <div className="feature-card color-purple">
                        <div className="feature-icon"><FaHandHoldingDollar /></div>
                        <div>
                            <h3>Opportunities</h3>
                            <p>Find internships, research opportunities, stipends, scholarships, and funding.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== MORE PLATFORM FEATURES ===== */}
            <section className="more-features-section">
                <h2 className="section-title">More on the Platform</h2>
                <p className="section-subtitle">
                    Everything you need to take a project from idea to a verified, showcased achievement
                </p>

                <div className="more-feature-grid">
                    <div className="more-feature-card color-amber">
                        <FaAward />
                        <h3>Verified Achievement Badges</h3>
                        <p>Earn badges once a mentor verifies your completed project or milestone.</p>
                    </div>
                    <div className="more-feature-card color-blue">
                        <FaComments />
                        <h3>Real-Time Team Chat</h3>
                        <p>Discuss tasks, share files, and stay in sync with your project team.</p>
                    </div>
                    <div className="more-feature-card color-green">
                        <FaChartLine />
                        <h3>Progress Tracking</h3>
                        <p>Track milestones, deadlines, and mentor feedback in one dashboard.</p>
                    </div>
                    <div className="more-feature-card color-red">
                        <FaShieldHalved />
                        <h3>Plagiarism-Free Verification</h3>
                        <p>Every submission is checked for originality before it's published.</p>
                    </div>
                    <div className="more-feature-card color-purple">
                        <FaCalendarDays />
                        <h3>Hackathons &amp; Events</h3>
                        <p>Get notified about upcoming hackathons, workshops, and innovation fests.</p>
                    </div>
                    <div className="more-feature-card color-teal">
                        <FaBookOpen />
                        <h3>Research Publications</h3>
                        <p>Publish research outcomes and get support with paper submissions.</p>
                    </div>
                </div>
            </section>

            {/* ===== HOW IT WORKS — TREE-STYLE TIMELINE ===== */}
            <section className="how-section">
                <h2 className="section-title">How It Works</h2>

                <div className="timeline">
                    <div className="timeline-spine" aria-hidden="true" />

                    <div className="timeline-item left color-blue">
                        <span className="timeline-connector" aria-hidden="true" />
                        <span className="timeline-node" aria-hidden="true" />
                        <div className="step">
                            <div className="step-number">1</div>
                            <h3>Discover</h3>
                            <p>Explore project ideas based on your interests and technical skills.</p>
                            <FaFileCircleCheck className="step-icon" />
                        </div>
                    </div>

                    <div className="timeline-item right color-green">
                        <span className="timeline-connector" aria-hidden="true" />
                        <span className="timeline-node" aria-hidden="true" />
                        <div className="step">
                            <div className="step-number">2</div>
                            <h3>Connect</h3>
                            <p>Connect with mentors, students, and researchers.</p>
                            <FaPeopleGroup className="step-icon" />
                        </div>
                    </div>

                    <div className="timeline-item left color-purple">
                        <span className="timeline-connector" aria-hidden="true" />
                        <span className="timeline-node" aria-hidden="true" />
                        <div className="step">
                            <div className="step-number">3</div>
                            <h3>Collaborate</h3>
                            <p>Build teams and work together on your project.</p>
                            <FaHandshake className="step-icon" />
                        </div>
                    </div>

                    <div className="timeline-item right color-red">
                        <span className="timeline-connector" aria-hidden="true" />
                        <span className="timeline-node" aria-hidden="true" />
                        <div className="step">
                            <div className="step-number">4</div>
                            <h3>Innovate</h3>
                            <p>Create, publish, and showcase your innovation.</p>
                            <FaRocket className="step-icon" />
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== WHO USES THIS PLATFORM ===== */}
            <section className="roles-section">
                <h2 className="section-title">Who Uses This Platform</h2>

                <div className="roles-grid">
                    <div className="role-card color-blue">
                        <FaGraduationCap />
                        <h3>Students</h3>
                        <p>Discover projects, build teams, request mentorship, and showcase your innovations.</p>
                    </div>
                    <div className="role-card color-purple">
                        <FaUserTie />
                        <h3>Faculty</h3>
                        <p>Mentor students, create research projects, and publish academic work.</p>
                    </div>
                    <div className="role-card color-teal">
                        <FaBuilding />
                        <h3>Departments</h3>
                        <p>Manage faculty, oversee student projects, and track innovation progress.</p>
                    </div>
                    <div className="role-card color-amber">
                        <FaHandHoldingDollar />
                        <h3>Clients</h3>
                        <p>Post requirements, find talented student teams, and track project delivery.</p>
                    </div>
                </div>
            </section>

            {/* ===== CTA ===== */}
            <section className="cta-section">
                <h2>Ready to Start Innovating?</h2>
                <p>Join thousands of students and mentors already building the future.</p>
                <div className="cta-buttons">
                    <button className="explore-btn ripple-btn" onClick={addRipple} type="button">
                        Get Started <FaArrowRight />
                    </button>
                    <button className="mentor-btn ripple-btn" onClick={addRipple} type="button">
                        Browse Projects
                    </button>
                </div>
            </section>

            {/* ===== FOOTER — REACH US ===== */}
            <footer className="home-footer">
                <div className="footer-inner">
                    <div className="footer-details">
                        <h2>Reach Us</h2>
                        <h3>Madanapalle Institute of Technology &amp; Science</h3>
                        <p className="footer-tag">Deemed to be University</p>

                        <div className="footer-line">
                            <FaLocationDot />
                            <p>
                                Madanapalle-Kadiri Road, NH-42, Kurabalakota Mandal,
                                Madanapalle-517325, Andhra Pradesh, India
                            </p>
                        </div>

                        <div className="footer-line">
                            <FaPhone />
                            <p>
                                <a href="tel:+918571280255">+91-8571-280255</a>,{" "}
                                <a href="tel:+918571280706">280706</a>
                            </p>
                        </div>

                        <div className="footer-line">
                            <FaEnvelope />
                            <p><a href="mailto:admissions@mits.ac.in">admissions@mits.ac.in</a></p>
                        </div>
                    </div>

                    <div className="footer-map">
                        <iframe
                            title="MITS Madanapalle Location"
                            src="https://www.google.com/maps?q=Madanapalle+Institute+of+Technology+and+Science&output=embed"
                            loading="lazy"
                            allowFullScreen
                        />
                    </div>
                </div>

                <p className="footer-copy">
                    &copy; {new Date().getFullYear()} Student Project &amp; Innovation Portal. Built for academic excellence.
                </p>
            </footer>
        </div>
    );
}