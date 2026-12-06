import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMe, type MeUser } from "../lib/api";

export default function ProfilePage({ title = "Profile" }: { title?: string }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMe()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Not logged in");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1>{title}</h1>

      {loading && (
        <div className="card" style={{ maxWidth: 480 }}>
          <small>Loading profile…</small>
        </div>
      )}

      {error && (
        <div className="card" style={{ maxWidth: 480 }}>
          <span className="err">{error}</span>
          <small>
            <Link to="/login" style={{ color: "var(--ac)" }}>
              Sign in →
            </Link>
          </small>
        </div>
      )}

      {user && (
        <div className="card" style={{ maxWidth: 480 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="avatar">{user.username[0]?.toUpperCase() ?? "U"}</div>
            <div>
              <h2>{user.username}</h2>
              <small>
                {user.email ?? "No email"} · {user.role} · {user.status ?? "approved"}
              </small>
            </div>
          </div>

          <div className="grid" style={{ marginTop: 8, marginBottom: 0 }}>
            <div className="card kpi" style={{ background: "var(--bg)" }}>
              <small>Total CO₂e</small>
              <strong>{(user.co2eqkg ?? 0).toLocaleString()} kg</strong>
            </div>
            <div className="card kpi" style={{ background: "var(--bg)" }}>
              <small>Target CO₂e</small>
              <strong>{(user.target_co2eqkg ?? 2000).toLocaleString()} kg</strong>
            </div>
          </div>

          <small>Area: {user.area || "Global Community"}</small>
        </div>
      )}
    </>
  );
}
