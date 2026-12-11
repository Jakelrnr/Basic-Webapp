import { Link } from "react-router-dom";

const TOPICS = [
  {
    id:"co2e",
    title: "Understanding CO₂e",
    summary: "CO₂ equivalent measures the climate impact of different greenhouse gases on one scale.",
    detail: "Everyday activities like heating, electricity, and commuting add up over the year.",
  },
  {
    id:"targets",
    title: "Setting Realistic Targets",
    summary: "Compare your monthly trend against your target and local community average.",
    detail: "Start with a 10–15% reduction goal and adjust as you log new entries.",
  },
  {
    id:"advisors",
    title: "Getting Advisor Help",
    summary: "Need tailored advice on solar, heat pumps, or smart meters?",
    detail: "Anyone can browse consultation services and book a session once signed in.",
  },
];

export default function InformationPage() {
  return (
    <>
      <nav className="indo-nav">
        {TOPICS.map((topic) => (
          <a key={topic.id} href={`#${topic.id}`}>
            {topic.title}
          </a>
        ))}
      </nav>

      <h1>Information</h1>

      {/* Intro banner card */}
      <div className="card" style={{ marginBottom: 12 }}>
        <h3>About This Platform</h3>
        <p style={{ margin: 0, color: "var(--mut)" }}>
          Learn how carbon footprint tracking works, how community averages are calculated, and how to lower your impact.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link to="/bookings">
            <button type="button">Browse Services</button>
          </Link>
          <Link to="/support">
            <button type="button" className="btn-secondary">
              Contact Support
            </button>
          </Link>
        </div>
      </div>

      {/* Grid of info cards */}
      <div className="grid">
        {TOPICS.map((topic) => (
          <section key={topic.id} id={topic.id} className="info-section">
            <h2>{topic.title}</h2>
            <p>{topic.summary}</p>
            <p>{topic.detail}</p>
          </section>
        ))}
      </div>
    </>
  );
}