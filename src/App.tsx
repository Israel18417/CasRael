import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import "./css/App.css";
import { profile } from "./data/siteData";
import { NAV_ITEMS, normalizeRoute, type RoutePath } from "./data/router";
import Logo from "./components/Logo";
import DeepSpaceBackground from "./components/DeepSpaceBackground";
import ScrollProgress from "./components/ScrollProgress";
import Hero from "./components/Hero";
import Footer from "./components/Footer";
import Assistant from "./components/Assistant";

const Services = lazy(() => import("./components/Services"));
const AboutPage = lazy(() => import("./components/AboutPage"));
const ContactForm = lazy(() => import("./components/ContactForm"));

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => normalizeRoute(window.location.pathname));
  const [pendingHash, setPendingHash] = useState<string | null>(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, "");
    if (cleanPath === "/projects") return "projects";
    return window.location.hash ? window.location.hash.slice(1) : null;
  });
  const [navOpen, setNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return window.localStorage.getItem("casrael-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useLayoutEffect(() => {
    document.getElementById("startup")?.remove();
  }, []);

  const scrollToTarget = useCallback((hash?: string) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "auto" : "smooth";

    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior });
  }, []);

  const navigate = useCallback(
    (nextPath: RoutePath, hash?: string) => {
      setNavOpen(false);
      const nextUrl = hash ? `${nextPath}#${hash}` : nextPath;
      if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
        window.history.pushState({}, "", nextUrl);
      }

      if (route === nextPath) {
        scrollToTarget(hash);
      } else {
        setRoute(nextPath);
        setPendingHash(hash ?? null);
      }
    },
    [route, scrollToTarget]
  );

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      scrollToTarget(pendingHash ?? undefined);
      if (pendingHash) {
        setPendingHash(null);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [route, pendingHash, scrollToTarget]);

  useEffect(() => {
    const handlePopState = () => {
      const cleanPath = window.location.pathname.replace(/\/+$/, "");
      setRoute(normalizeRoute(window.location.pathname));
      if (cleanPath === "/projects") {
        setPendingHash("projects");
      } else {
        setPendingHash(window.location.hash ? window.location.hash.slice(1) : null);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem("casrael-theme", next);
      } catch {
        // Ignore storage restrictions.
      }
      return next;
    });
  };

  const renderPage = () => {
    switch (route) {
      case "/services":
        return <Services onNavigate={navigate} />;
      case "/about":
        return <AboutPage profile={profile} onNavigate={navigate} />;
      case "/contact":
        return <ContactForm profile={profile} />;
      case "/":
      default:
        return <Hero profile={profile} onNavigate={navigate} />;
    }
  };

  const isItemActive = (itemPath: RoutePath, itemHash?: string) =>
    route === itemPath && !itemHash;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell" data-theme={theme}>
        <DeepSpaceBackground theme={theme} />
        <ScrollProgress />

        <header className={`site-header${isScrolled ? " scrolled" : ""}`}>
          <Logo onNavigate={navigate} theme={theme} />

          <nav className="site-nav" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item.path, item.hash);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={active ? "active" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item.path, item.hash);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="header-controls">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "day" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "day" : "dark"} theme`}
            >
              <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
              <span>{theme === "dark" ? "Day" : "Dark"}</span>
            </button>

            <button
              className={`hamburger${navOpen ? " open" : ""}`}
              type="button"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setNavOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </header>

        <div
          className={`mobile-nav-overlay${navOpen ? " open" : ""}`}
          aria-hidden="true"
          onClick={() => setNavOpen(false)}
        />

        <nav
          className={`mobile-nav-drawer${navOpen ? " open" : ""}`}
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          aria-hidden={!navOpen}
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item.path, item.hash);
            return (
              <a
                key={item.id}
                href={item.href}
                className={active ? "active" : undefined}
                tabIndex={navOpen ? 0 : -1}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(item.path, item.hash);
                }}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            className="mobile-theme-toggle"
            onClick={toggleTheme}
            tabIndex={navOpen ? 0 : -1}
          >
            Switch to {theme === "dark" ? "day" : "dark"} theme
          </button>
        </nav>

        <main className="page-main">
          <Suspense
            fallback={
              <div className="page-loading" role="status">
                Loading page…
              </div>
            }
          >
            {renderPage()}
          </Suspense>
        </main>

        <Footer currentRoute={route} onNavigate={navigate} theme={theme} />
        <Assistant onNavigate={navigate} />

        <button
          className={`back-to-top${isScrolled ? " visible" : ""}`}
          type="button"
          onClick={() => scrollToTarget()}
          aria-label="Back to top"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>
    </MotionConfig>
  );
}
