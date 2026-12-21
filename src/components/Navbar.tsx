import type { Theme } from "../hooks/useTheme";

export interface NavLink { label: string; href: string; current?: boolean; onClick?: () => void }

interface Props {
  visible: boolean;
  theme: Theme;
  links: NavLink[];
  onToggleTheme: () => void;
}

export default function Navbar({ visible, theme, links, onToggleTheme }: Props) {
  return (
    <header className={`navbar ${visible ? "is-visible" : ""}`}>
      <a className="navbar__brand" href="/#itinerary">Tasmania 2026</a>
      <nav aria-label="Primary" style={{ marginRight: "auto" }}>
        <ul className="navbar__links">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                onClick={l.onClick ? (e) => { e.preventDefault(); l.onClick!(); } : undefined}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        className="theme-btn"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      >
        {theme === "dark" ? "Light" : "Dark"}<span className="theme-btn__mode"> mode</span>
      </button>
    </header>
  );
}
