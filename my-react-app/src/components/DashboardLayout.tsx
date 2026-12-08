import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { getMe, logout, type MeUser } from "../lib/api";
import { APP_NAME } from "../lib/config";
import { useTheme } from "../lib/themeContext";
import Inspector from "./Inspector";

const links = [
  { to: "/homepage", label: "KPIs" },
  { to: "/progress", label: "Progress" },
  { to: "/bookings", label: "Bookings" },
  { to: "/profile", label: "Profile" },
  { to: "/account", label: "Account" },
  { to: "/information", label: "Information" },
  { to: "/support", label: "Support" },
  { to: "/settings", label: "Settings" },
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [user, setUser] = useState<MeUser | null>(null);

  useEffect(() => {
    let active = true;
    getMe()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // ignore network error on logout and still return to login
    }
    setUser(null);
    navigate("/login");
  }

  return (
    <div className="shell">
      <nav className="side">
        <Link to="/homepage" className="side-brand">
          <span>{APP_NAME}</span>
        </Link>

        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {label}
          </NavLink>
        ))}

        <div className="side-actions">
          <button type="button" onClick={toggleTheme}>
            Theme: {theme === "dark" ? "Dark" : "Light"}
          </button>
          <button type="button" onClick={() => setInspectorOpen((v) => !v)}>
            {inspectorOpen ? "Hide" : "Show"} inspector
          </button>
          {user ? (
            <button type="button" onClick={handleLogout}>
              Log out ({user.username})
            </button>
          ) : (
            <>
              <button type="button" onClick={() => navigate("/login")}>
                Sign in
              </button>
              <button type="button" onClick={() => navigate("/signup")}>
                Create account
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="shell-main">
        <Outlet />
      </main>

      {inspectorOpen && <Inspector />}
    </div>
  );
}
