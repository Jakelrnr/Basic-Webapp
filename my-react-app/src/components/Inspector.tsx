import { useState } from "react";
import { clearTraces, useTraces } from "../lib/inspector";

export default function Inspector() {
  const traces = useTraces();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <aside className="inspector">
      <div className="ihead">
        <b>Network Inspector</b>
        <button type="button" className="btn-secondary" onClick={clearTraces}>
          Clear
        </button>
      </div>

      {traces.length === 0 && (
        <p>
          <small>Navigate around or submit actions — API requests appear here.</small>
        </p>
      )}

      {traces.map((t) => (
        <div key={t.id} className="trace">
          <div className="tline" onClick={() => setSelectedId(selectedId === t.id ? null : t.id)}>
            <span className={`m ${t.method}`}>{t.method}</span>
            <code>{t.url}</code>
            <span className={t.error || (t.status ?? 200) >= 400 ? "down" : "up"}>
              {t.status ?? (t.error ? "ERR" : "…")}
            </span>
            <small>{t.ms ?? ""}ms</small>
          </div>

          {selectedId === t.id && (
            <div>
              <h5>Request headers</h5>
              <pre>{JSON.stringify(t.reqHeaders, null, 2)}</pre>
              {t.reqBody !== undefined && (
                <>
                  <h5>Request body</h5>
                  <pre>{JSON.stringify(t.reqBody, null, 2)}</pre>
                </>
              )}
              <h5>Response body</h5>
              <pre>{JSON.stringify(t.resBody ?? t.error, null, 2)?.slice(0, 1500)}</pre>
              <small>{t.time}</small>
            </div>
          )}
        </div>
      ))}
    </aside>
  );
}
