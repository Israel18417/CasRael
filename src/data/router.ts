export type RoutePath = "/" | "/services" | "/about" | "/contact";

export interface NavItem {
  id: string;
  path: RoutePath;
  hash?: string;
  href: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", path: "/", href: "/", label: "Home" },
  { id: "projects", path: "/", hash: "projects", href: "/#projects", label: "Projects" },
  { id: "services", path: "/services", href: "/services", label: "Services" },
  { id: "about", path: "/about", href: "/about", label: "About" },
  { id: "contact", path: "/contact", href: "/contact", label: "Contact" },
];

const VALID_ROUTES = new Set<RoutePath>(["/", "/services", "/about", "/contact"]);

export function normalizeRoute(pathname: string): RoutePath {
  const cleaned = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (VALID_ROUTES.has(cleaned as RoutePath)) {
    return cleaned as RoutePath;
  }
  return "/";
}
