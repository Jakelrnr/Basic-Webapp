import { useEffect, useState } from "react";
import AccountGate from "../components/AccountGate";
import { getMe, type MeUser } from "../lib/api";

export default function ProfilePage({ title = "Profile" }: { title?: string }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMe()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => {
        if (active) setUser(null);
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

      {!loading && !user && (
        <div className="card" style={{ maxWidth: 480 }}>
          <AccountGate
            title="Sign in to view your Profile"
            message="Create an account or sign in to view your household CO₂ profile and targets."
          />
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
