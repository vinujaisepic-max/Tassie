import type { Theme } from "../hooks/useTheme";

// Add real links later, e.g. { label: "Itinerary", href: "/itinerary" }.
export const NAV_LINKS: { label: string; href: string }[] = [];

interface Props {
  visible: boolean;
  theme: Theme;
  onToggleTheme: () => void;
}

export default function Navbar({ visible, theme, onToggleTheme }: Props) {
  return (
    <header className={`navbar ${visible ? "is-visible" : ""}`}>
      <span className="navbar__brand">Tasmania 2026</span>
      <nav aria-label="Primary" style={{ marginRight: "auto" }}>
        <ul className="navbar__links">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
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
        {theme === "dark" ? "Light mode" : "Dark mode"}
      </button>
    </header>
  );
}
