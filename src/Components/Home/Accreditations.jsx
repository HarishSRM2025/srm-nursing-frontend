import { useEffect, useRef } from "react";
import incLogo from '../../assets/images/accreditations/indian-nursing-council.png';
import tnmgrmuLogo from '../../assets/images/accreditations/tnmgrmu-emblem.png';
import tnncLogo from '../../assets/images/accreditations/tnnc-logo.png';

/* ─── ACCREDITATIONS ─── */
const accreds = [
  { logo: incLogo, name: "Indian Nursing Council", shortName: "INC", desc: "Recognized by the Indian Nursing Council." },
  { logo: tnmgrmuLogo, name: "Tamil Nadu Dr. M.G.R. Medical University", shortName: "TNMGRMU", desc: "Affiliated to Tamil Nadu Dr. M.G.R. Medical University." },
  { logo: tnncLogo, name: "Tamil Nadu Nurses and Midwives Council", shortName: "TNNMC", desc: "Recognized by the Tamil Nadu Nurses and Midwives Council." },
];

export function Accreditations() {
  const sectionRef = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    sectionRef.current?.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="accreditations" className="accreditations-section" ref={sectionRef}>
      <div className="container">
        <div className="section-header reveal">
          <div className="section-eyebrow">Accreditation & Recognition</div>
          <h2 className="section-title">Recognized by Nursing Authorities</h2>
          <p className="section-desc">Our affiliations and recognition support quality nursing education and professional standards.</p>
        </div>
        <div className="accred-grid">
          {accreds.map((a, i) => (
            <div key={a.name} className={`accred-card reveal${i === 1 ? " reveal-delay-1" : i === 2 ? " reveal-delay-2" : i === 3 ? " reveal-delay-3" : ""}`}>
              <div className="accred-logo-stage"><img src={a.logo} alt={`${a.shortName} logo`} /></div>
              <div className="accred-card-copy">
                <span className="accred-name">{a.shortName}</span>
                <h3 className="accred-full-name">{a.name}</h3>
                <p className="accred-desc">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
