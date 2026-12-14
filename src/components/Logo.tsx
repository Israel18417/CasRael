import { type RoutePath } from "../data/router";

interface LogoProps {
  onNavigate: (path: RoutePath) => void;
  theme: "dark" | "light";
}

export default function Logo({ onNavigate, theme }: LogoProps) {
  return (
    <a
      className="logo-mark"
      href="/"
      onClick={(event) => {
        event.preventDefault();
        onNavigate("/");
      }}
      aria-label="CasRael Innovation Nexus Ltd — Go to home page"
    >
      <img
        className="brand-logo"
        src={`/images/casrael-logo-${theme === "dark" ? "dark" : "light"}.png`}
        alt="CasRael Innovation Nexus Ltd"
        fetchPriority="high"
      />
    </a>
  );
}
