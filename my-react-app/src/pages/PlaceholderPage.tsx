export default function PlaceholderPage({ title = "Overview" }: { title?: string }) {
  return (
    <>
      <h1>{title}</h1>
      <div className="card" style={{ maxWidth: 640 }}>
        <h3>{title}</h3>
        <p style={{ margin: 0, color: "var(--mut)" }}>
          This section is ready for your {title.toLowerCase()} details and upcoming backend integrations.
        </p>
      </div>
    </>
  );
}
