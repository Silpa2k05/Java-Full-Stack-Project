import { Link } from "react-router-dom";
import { FaLocationDot, FaPhone, FaEnvelope } from "react-icons/fa6";
import "../../pages/Home.css";

export default function PublicFooter() {
    return (
        <div className="home-page" style={{ minHeight: "auto", animation: "none", opacity: 1 }}>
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

                <div className="footer-copy">
                    <p>&copy; {new Date().getFullYear()} MITS Student Project &amp; Innovation Portal. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
