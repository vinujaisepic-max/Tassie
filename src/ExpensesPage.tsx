import Navbar from "./components/Navbar";
import { useTheme } from "./hooks/useTheme";

// The expense tracker is a separate, unmodified HTML file (public/expenses.html). It is shown here under the site navbar.
// Navbar height = 56px + the phone safe-area inset (see .navbar in index.css). No sandbox attribute.
const NAVBAR = "calc(56px + env(safe-area-inset-top))";
export default function ExpensesPage() {
  const { theme, toggle } = useTheme();
  return (
    <>
      <Navbar
        visible
        theme={theme}
        onToggleTheme={toggle}
        links={[
          { label: "Itinerary", href: "/#itinerary" },
          { label: "Expenses", href: "/tracker", current: true },
        ]}
      />
      <iframe
        src="/expenses.html"
        title="Expense tracker"
        style={{ display: "block", width: "100%", height: `calc(100dvh - ${NAVBAR})`, marginTop: NAVBAR, border: 0 }}
      />
    </>
  );
}
