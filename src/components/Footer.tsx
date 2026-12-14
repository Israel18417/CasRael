import { NAV_ITEMS, type RoutePath } from "../data/router";
import { profile } from "../data/siteData";
import SocialLinks from "./SocialLinks";

interface FooterProps {
  currentRoute: RoutePath;
  onNavigate: (path: RoutePath, hash?: string) => void;
  theme: "dark" | "light";
}

export default function Footer({ currentRoute, onNavigate, theme }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <a
          href="/"
          className="footer-logo-link"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("/");
          }}
          aria-label="CasRael Home"
        >
          <img
            className="footer-brand-logo"
            src={`/images/casrael-logo-${theme === "dark" ? "dark" : "light"}.png`}
            alt="CasRael Innovation Nexus Ltd"
          />
        </a>

        <nav className="footer-nav" aria-label="Footer navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={currentRoute === item.path && !item.hash ? "active" : undefined}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.path, item.hash);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <SocialLinks />
      </div>

      <p className="footer-copy">
        &copy; {year} {profile.name}. Established 2019. All rights reserved.
      </p>
    </footer>
  );
}
