import { motion } from "framer-motion";
import { personalProfile, type Profile } from "../data/siteData";
import SocialLinks from "./SocialLinks";
import { type RoutePath } from "../data/router";

interface AboutPageProps {
  profile: Profile;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export default function AboutPage({ profile, onNavigate }: AboutPageProps) {
  return (
    <motion.div
      className="about-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <section className="brand-story-panel page-panel">
        <div className="brand-story-copy">
          <span className="eyebrow">About CasRael</span>
          <h2>A diversified company, built around practical innovation.</h2>
          <p>{profile.brandStory}</p>

          <div className="corporate-purpose-grid">
            <article>
              <h3>Our mission</h3>
              <p>
                Transform ideas into practical solutions, create business opportunities, and deliver value through innovation, technology, and enterprise.
              </p>
            </article>
            <article>
              <h3>Our vision</h3>
              <p>
                To be a trusted innovation and business company creating sustainable opportunities in Nigeria and international markets.
              </p>
            </article>
          </div>

          <ul className="brand-values">
            {profile.brandValues.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="founder-page-panel page-panel">
        <div className="founder-hero">
          <img
            className="founder-portrait"
            src="/images/israel-ogunnaike-portrait.jpg"
            alt="Israel Ogunnaike"
          />
          <div className="founder-intro">
            <span className="eyebrow">Founder &amp; Leadership</span>
            <h2>{personalProfile.name}</h2>
            <p className="founder-role">{personalProfile.title}</p>
            <p className="founder-summary">{personalProfile.summary}</p>
            <div className="founder-actions">
              <a
                href="/contact"
                className="btn-primary"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate("/contact");
                }}
              >
                Get in touch
              </a>
              <a
                href="/#projects"
                className="btn-secondary"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate("/", "projects");
                }}
              >
                View work
              </a>
            </div>
            <SocialLinks variant="profile" />
          </div>
        </div>

        <div className="founder-details-grid">
          <div className="founder-detail-block">
            <h3>Experience</h3>
            <div className="profile-timeline">
              {personalProfile.experience.map((item) => (
                <article
                  className="profile-timeline-item"
                  key={`${item.organization}-${item.title}`}
                >
                  <div className="profile-timeline-heading">
                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.organization}</p>
                    </div>
                    <span>{item.period}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="founder-detail-block">
            <h3>Education</h3>
            <div className="profile-education-list">
              {personalProfile.education.map((item) => (
                <article key={item.school}>
                  <div>
                    <h4>{item.school}</h4>
                    <p>{item.qualification}</p>
                  </div>
                  <span>{item.period}</span>
                </article>
              ))}
            </div>

            <div className="founder-skills-section">
              <h3>Skills &amp; Languages</h3>
              <div className="profile-skill-list">
                {personalProfile.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <p className="profile-languages">
                <strong>Languages:</strong> {personalProfile.languages.join(", ")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
