import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMe, logout, type MeUser } from "../lib/api";

export default function AccountPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<MeUser | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMe().then(setUser).catch((err) => setError(err instanceof Error ? err.message : "Not signed in"));
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // ignore error
    }
    navigate("/login");
  }

  return (
    <>
      <h1>Account</h1>
      <div className="card" style={{ maxWidth: 480 }}>
        {user ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div className="avatar">{user.username[0]?.toUpperCase() ?? "U"}</div>
              <div>
                <h2>{user.username}</h2>
                <small>
                  ID #{user.id} · Role: {user.role}
                </small>
              </div>
            </div>
            <small>Email: {user.email ?? "—"}</small>
            <small>Status: {user.status ?? "approved"}</small>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button type="button" onClick={handleLogout}>
                Log out
              </button>
              <Link to="/settings">
                <button type="button" className="btn-secondary">
                  Settings
                </button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>{error || "You are not currently signed in."}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <Link to="/login">
                <button type="button">Sign in</button>
              </Link>
              <Link to="/signup">
                <button type="button" className="btn-secondary">
                  Create account
                </button>
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
