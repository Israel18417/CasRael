import { motion, useReducedMotion } from "framer-motion";
import { useState, useEffect } from "react";
import { divisions, projects, type Profile } from "../data/siteData";
import { type RoutePath } from "../data/router";
import ProjectOrbit from "./ProjectOrbit";

interface HeroProps {
  profile: Profile;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

const ROLES = [
  "Technology & Software Solutions",
  "Digital & Innovation Services",
  "Commerce & General Trading",
];

function useTypewriter(words: string[], enabled: boolean, speed = 80, pause = 2000) {
  const [displayed, setDisplayed] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(words[0]);
      return;
    }

    const current = words[wordIdx];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && charIdx < current.length) {
      timeout = setTimeout(() => setCharIdx((c) => c + 1), speed);
    } else if (!deleting && charIdx === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx((c) => c - 1), speed / 2);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setWordIdx((w) => (w + 1) % words.length);
    }

    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause, enabled]);

  useEffect(() => {
    if (!enabled) return;
    setDisplayed(words[wordIdx].slice(0, charIdx));
  }, [charIdx, wordIdx, words, enabled]);

  return enabled ? displayed : words[0];
}

export default function Hero({ profile, onNavigate }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const typedRole = useTypewriter(ROLES, prefersReducedMotion !== true);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.14,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 18, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.55, ease: "easeOut" },
    },
  };

  const highlights = [
    { number: "2019", label: "Established" },
    { number: String(divisions.length).padStart(2, "0"), label: "Core Divisions" },
    { number: String(projects.length).padStart(2, "0"), label: "Selected Projects" },
  ];

  return (
    <div className="home-page">
      <motion.section
        className="hero-panel"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="hero-copy">
          <motion.span className="eyebrow" variants={itemVariants}>
            {profile.name} · Established 2019
          </motion.span>
          <motion.h1 variants={itemVariants}>
            Engineering Innovation.<br />Empowering Enterprise.
          </motion.h1>
          <motion.p className="hero-owner" variants={itemVariants}>
            Nigeria · International Markets
          </motion.p>
          <motion.p className="hero-role" variants={itemVariants}>
            <span aria-hidden="true">{typedRole}</span>
            <span className="sr-only">
              Technology and software solutions, digital and innovation services, commerce and general trading
            </span>
            <span className="typewriter-cursor" aria-hidden="true" />
          </motion.p>
          <motion.p className="hero-description" variants={itemVariants}>
            {profile.description}
          </motion.p>

          <motion.div className="hero-actions" variants={itemVariants}>
            <a
              href="/#projects"
              className="btn-primary"
              onClick={(event) => {
                event.preventDefault();
                onNavigate("/", "projects");
              }}
            >
              Explore Projects
            </a>
            <a
              href="/contact"
              className="btn-secondary"
              onClick={(event) => {
                event.preventDefault();
                onNavigate("/contact");
              }}
            >
              Partner With Us
            </a>
          </motion.div>

          <motion.div className="stats-row home-stats" variants={itemVariants}>
            {highlights.map((item) => (
              <div className="stat-item" key={item.label}>
                <span className="stat-number">{item.number}</span>
                <span className="stat-label">{item.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <ProjectOrbit />

      <motion.section
        className="home-divisions-overview"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
      >
        <div className="home-section-top">
          <div>
            <span className="eyebrow">What We Do</span>
            <h2>Four connected divisions.</h2>
          </div>
          <a
            href="/services"
            className="text-link"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/services");
            }}
          >
            Explore all services →
          </a>
        </div>

        <div className="home-division-grid">
          {divisions.map((division) => (
            <a
              key={division.id}
              href="/services"
              className="home-division-card"
              onClick={(event) => {
                event.preventDefault();
                onNavigate("/services");
              }}
            >
              <h3>{division.title}</h3>
              <p>{division.summary}</p>
              <span className="home-division-link">
                {division.capabilities.length} capabilities →
              </span>
            </a>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
