import { useEffect, useRef, useState } from "react";
import { animate, createTimeline, stagger } from "animejs";
import AccountGate from "../components/AccountGate";
import { addFootprintEntry, deleteFootprintEntry, getKpi, setKpiTarget, type Kpi } from "../lib/api";
import { prefersReducedMotion } from "../lib/motion";

export default function ProgressPage({ title = "Progress" }: { title?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [error, setError] = useState("");
  const [co2Input, setCo2Input] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [targetInput, setTargetInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const data = await getKpi();
      setKpi(data);
      setTargetInput(String(data.target_kg ?? 2000));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load progress");
    }
  }

  useEffect(() => {
    let active = true;
    getKpi()
      .then((data) => {
        if (!active) return;
        setKpi(data);
        setTargetInput(String(data.target_kg ?? 2000));
        setError("");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load progress");
      });
    return () => {
      active = false;
    };
  }, []);

  const totalKg = kpi?.total_kg ?? 0;
  const targetKg = kpi?.target_kg ?? 2000;
  const recentCount = kpi?.recent_logs?.length ?? 0;

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const tl = createTimeline({ defaults: { ease: "outExpo" } })
      .add(el.querySelectorAll(".kpi-card"), {
        opacity: [0, 1],
        translateY: [12, 0],
        duration: 600,
        delay: stagger(80),
      });

    const counters = Array.from(el.querySelectorAll<HTMLElement>("[data-count]")).flatMap((node) => {
      const target = Number(node.dataset.count);
      if (Number.isNaN(target) || !node.firstChild) return [];
      const obj = { v: 0 };
      return [
        animate(obj, {
          v: target,
          duration: 900,
          ease: "outExpo",
          onUpdate: () => {
            node.firstChild!.nodeValue = Math.round(obj.v).toLocaleString();
          },
        }),
      ];
    });

    return () => {
      tl.revert();
      counters.forEach((c) => c.revert());
    };
  }, [totalKg, targetKg, recentCount]);

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    const val = Number(co2Input);
    if (Number.isNaN(val) || val < 0) return;
    setBusy(true);
    try {
      await addFootprintEntry({ co2eqkg: val, note: noteInput || "Emission recorded" });
      setCo2Input("");
      setNoteInput("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to log entry");
    } finally {
      setBusy(false);
    }
  }

  async function handleSetTarget(e: React.FormEvent) {
    e.preventDefault();
    const val = Number(targetInput);
    if (Number.isNaN(val) || val <= 0) return;
    setBusy(true);
    try {
      await setKpiTarget(val);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update target");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: number) {
    setBusy(true);
    try {
      await deleteFootprintEntry(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete entry");
    } finally {
      setBusy(false);
    }
  }

  const pctUsed = targetKg > 0 ? Math.min(100, Math.round((totalKg / targetKg) * 100)) : 0;
  const isAuthed = kpi?.authenticated !== false;

  return (
    <div ref={root}>
      <h1>{title}</h1>

      {error && (
        <div className="card" style={{ marginBottom: 12 }}>
          <span className="err">{error}</span>
        </div>
      )}

      <div className="grid">
        <div className="card kpi kpi-card">
          <small>{isAuthed ? "Total Logged (kg CO₂e)" : "Community Avg (kg CO₂e)"}</small>
          <strong data-count={totalKg}>0</strong>
          <div className="bar">
            <div style={{ width: `${pctUsed}%` }} />
          </div>
          <small>{pctUsed}% of target limit</small>
        </div>

        <div className="card kpi kpi-card">
          <small>Emission Target (kg)</small>
          <strong data-count={targetKg}>0</strong>
          <small>Monthly / household threshold</small>
        </div>

        <div className="card kpi kpi-card">
          <small>Logged Entries</small>
          <strong data-count={recentCount}>0</strong>
          <small>{isAuthed ? "Recent activity records" : "Sign in to record entries"}</small>
        </div>
      </div>

      {!isAuthed ? (
        <div className="card">
          <AccountGate
            title="Account required to track personal progress"
            message="Sign in or create an account to log your emissions, set your own CO₂ target, and view your entry history."
          />
        </div>
      ) : (
        <div className="grid two">
          <div className="card">
            <h3>Log Emission Entry</h3>
            <form onSubmit={handleAddEntry} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                type="number"
                min={0}
                placeholder="Amount (kg CO₂e)"
                value={co2Input}
                onChange={(e) => setCo2Input(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Note (e.g. Electricity, Commute)"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
              />
              <button type="submit" disabled={busy}>
                Add Entry
              </button>
            </form>

            <form
              onSubmit={handleSetTarget}
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                paddingTop: 10,
                borderTop: "1px solid var(--bd)",
              }}
            >
              <input
                type="number"
                min={1}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="Target kg"
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn-secondary" disabled={busy}>
                Update Target
              </button>
            </form>
          </div>

          <div className="card">
            <h3>Recent Footprint Logs</h3>
            {!kpi?.recent_logs || kpi.recent_logs.length === 0 ? (
              <small>No logs recorded yet.</small>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {kpi.recent_logs.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: "6px 8px",
                      borderRadius: 8,
                      background: "var(--bg)",
                      border: "1px solid var(--bd)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{entry.note}</div>
                      <small>{entry.logged_at.slice(0, 10)}</small>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <b>{entry.co2eqkg} kg</b>
                      <button
                        type="button"
                        className="btn-danger"
                        disabled={busy}
                        onClick={() => handleDelete(entry.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
