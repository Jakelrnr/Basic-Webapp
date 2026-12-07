import { Link } from "react-router-dom";

interface AccountGateProps {
  title: string;
  message: string;
  compact?: boolean;
}

export default function AccountGate({ title, message, compact = false }: AccountGateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        padding: compact ? "12px" : "14px",
        borderRadius: 10,
        background: "var(--bg)",
        border: "1px dashed var(--bd)",
      }}
    >
      <div style={{ fontWeight: 600 }}>{title}</div>
      <small style={{ lineHeight: 1.45 }}>{message}</small>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 2 }}>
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
  );
}
