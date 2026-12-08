import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate";
import { getKpi, type Kpi } from "../lib/api";

function TrendChart({ data }: { data: { month: string; kg: number }[] }) {
  if (data.length === 0) {
    return <small>No monthly trend entries recorded yet.</small>;
  }

  const width = 460;
  const height = 200;
  const padX = 36;
  const padY = 20;
  const maxVal = Math.max(...data.map((d) => d.kg), 1);

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.kg / maxVal) * (height - padY * 2);
    return { ...d, x, y };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: 220 }}>
      {[0.25, 0.5, 0.75, 1].map((t) => {
        const y = height - padY - t * (height - padY * 2);
        return (
          <line
            key={t}
            x1={padX}
            y1={y}
            x2={width - padX}
            y2={y}
            stroke="var(--bd)"
            strokeDasharray="3 3"
          />
        );
      })}
      <polyline
        fill="none"
        stroke="var(--ac)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={polyline}
      />
      {points.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r="4" fill="var(--ac)" />
          <text
            x={p.x}
            y={height - 4}
            textAnchor="middle"
            fontSize="10"
            fill="var(--mut)"
          >
            {p.month.slice(-2)}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getKpi()
      .then((res) => {
        if (active) setKpi(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load KPIs");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const maxLeaderKg = Math.max(...(kpi?.leaderboard.map((r) => r.kg) ?? [1]), 1);
  const isAuthed = kpi?.authenticated !== false;

  return (
    <>
      <h1>KPIs</h1>

      {loading && (
        <div className="card">
          <small>Loading KPIs…</small>
        </div>
      )}

      {error && (
        <div className="card" style={{ marginBottom: 12 }}>
          <span className="err">{error}</span>
          <small>Make sure the backend is running on port 8001.</small>
        </div>
      )}

      {kpi && !isAuthed && (
        <div
          className="card"
          style={{
            marginBottom: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <strong>Community Overview</strong>
            <div>
              <small>
                Browse public footprint trends freely. An account is only needed for bookings, personal logs, and leaderboards.
              </small>
            </div>
          </div>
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
        </div>
      )}

      {kpi && (
        <>
          <div className="grid">
            <div className="card kpi">
              <small>{isAuthed ? "Total Footprint" : "Community Footprint Avg"}</small>
              <strong>{kpi.total_kg.toLocaleString()} kg</strong>
              {kpi.change_pct !== null ? (
                <span className={kpi.change_pct <= 0 ? "up" : "down"}>
                  {kpi.change_pct <= 0 ? "▼" : "▲"} {Math.abs(kpi.change_pct)}% vs prev month
                </span>
              ) : (
                <small>CO₂ equivalent logged</small>
              )}
            </div>

            <div className="card kpi">
              <small>Target Limit</small>
              <strong>{(kpi.target_kg ?? 2000).toLocaleString()} kg</strong>
              <span className={kpi.total_kg <= (kpi.target_kg ?? 2000) ? "up" : "down"}>
                {kpi.total_kg <= (kpi.target_kg ?? 2000) ? "Within target" : "Over target"}
              </span>
            </div>

            <div className="card kpi">
              <small>Area Average ({kpi.area ?? "Global"})</small>
              <strong>{kpi.area_avg_kg.toLocaleString()} kg</strong>
              <small>{kpi.area_size} neighbours compared</small>
            </div>

            <div className="card kpi">
              <small>Area Rank</small>
              <strong>{isAuthed ? (kpi.rank ? `#${kpi.rank}` : "—") : "Account"}</strong>
              <small>{isAuthed ? "Lower emissions rank higher" : "Sign in to join leaderboard"}</small>
            </div>
          </div>

          <div className="grid two">
            <div className="card">
              <h3>{isAuthed ? "Monthly Trend (kg CO₂e)" : "Community Monthly Trend (kg CO₂e)"}</h3>
              <TrendChart data={kpi.trend} />
            </div>

            <div className="card">
              <h3>Area Leaderboard</h3>
              {!isAuthed ? (
                <AccountGate
                  compact
                  title="Sign in for the Area Leaderboard"
                  message="Create an account or sign in to see your rank and compare emissions with neighbours."
                />
              ) : kpi.leaderboard.length === 0 ? (
                <small>No leaderboard entries available yet.</small>
              ) : (
                kpi.leaderboard.map((row, idx) => (
                  <div key={`${row.rank}-${row.name}`} className={`row${row.you ? " me" : ""}`}>
                    <span>{["#1", "#2", "#3"][idx] ?? `#${row.rank}`}</span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {row.name}
                    </span>
                    <div className="bar">
                      <div style={{ width: `${Math.min(100, (row.kg / maxLeaderKg) * 100)}%` }} />
                    </div>
                    <b style={{ textAlign: "right" }}>{row.kg} kg</b>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
