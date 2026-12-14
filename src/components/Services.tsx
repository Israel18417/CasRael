import { useState } from "react";
import { motion } from "framer-motion";
import { divisions } from "../data/siteData";
import { type RoutePath } from "../data/router";

interface ServicesProps {
  onNavigate: (path: RoutePath) => void;
}

export default function Services({ onNavigate }: ServicesProps) {
  const [activeDivisionId, setActiveDivisionId] = useState<string>(divisions[0].id);

  const selectedDivision =
    divisions.find((division) => division.id === activeDivisionId) ?? divisions[0];

  return (
    <motion.section
      className="service-panel page-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="service-copy">
        <span className="eyebrow">Services &amp; Divisions</span>
        <h2>Solutions that connect technology and enterprise.</h2>
        <p className="service-intro">
          We work with individuals and organisations across four connected divisions to solve practical technology, digital, commercial, and media challenges.
        </p>

        <div className="division-tabs" role="tablist" aria-label="Business divisions">
          {divisions.map((division) => {
            const isActive = division.id === selectedDivision.id;
            return (
              <button
                key={division.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`division-tab${isActive ? " active" : ""}`}
                onClick={() => setActiveDivisionId(division.id)}
              >
                {division.shortTitle}
              </button>
            );
          })}
        </div>

        <motion.div
          key={selectedDivision.id}
          role="tabpanel"
          className="division-detail-block"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="division-header">
            <h3>{selectedDivision.title}</h3>
            <p>{selectedDivision.summary}</p>
          </div>

          <div className="service-grid">
            {selectedDivision.capabilities.map((capability) => (
              <article key={capability.title} className="service-card">
                <h4>{capability.title}</h4>
                <p className="capability-problem">{capability.problem}</p>
                <p className="capability-approach">{capability.approach}</p>
              </article>
            ))}
          </div>
        </motion.div>

        <div className="partnership-callout">
          <div>
            <span className="additional-service-label">Partnerships &amp; opportunities</span>
            <h3>Open to building lasting business relationships.</h3>
            <p>
              We welcome corporate collaborations, technology partnerships, suppliers, distributors, investment, and commercial enquiries in Nigeria and internationally.
            </p>
          </div>
          <a
            href="/contact"
            className="btn-primary"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/contact");
            }}
          >
            Partner With Us
          </a>
        </div>
      </div>
    </motion.section>
  );
}
