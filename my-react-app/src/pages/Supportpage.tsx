import { useEffect, useState } from "react";
import AccountGate from "../components/AccountGate";
import {
  getMe,
  listTickets,
  createTicket,
  deleteTicket,
  type MeUser,
  type Ticket,
} from "../lib/api";


export default function SupportPage({ title = "Support" }: { title?: string }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const[loading,setLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject,setSubject] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const[error,setError] = useState("");

  async function refresh(){
    try{
      setTickets(await listTickets());}
      catch(err){
        setError(err instanceof Error ? err.message : "Failed to load tickets");
      }
    }
  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const me = await getMe();
        if (!active) return;
        setUser(me);
        try {
          const list = await listTickets();
          if (active) setTickets(list);
        } catch (err) {
          if (active) setError(err instanceof Error ? err.message : "Failed to load tickets");
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, []);
    
    
    async function handleAddTicket(e:React.FormEvent){
      e.preventDefault();
      if (!subject.trim() ||!message.trim()) return;
      setBusy(true);
      setError("");
      try{
        await createTicket({subject,message});
        setSubject("");
        setMessage("");
        await refresh();
      }catch(err){
        setError(err instanceof Error ? err.message : "Failed to create ticket");
      }finally{
        setBusy(false);
      }
    }

  async function handleDelete(id:number){
    setBusy(true);
    setError("");
    try{
      await deleteTicket(id);
      await refresh();
    }catch(err){
      setError(err instanceof Error ? err.message : "Failed to delete ticket");
    }finally{
      setBusy(false);
    }
  }
  const openCount = tickets.filter((t) => t.status === "open").length;

  return (
    <>
    <h1>{title}</h1>
    {loading&&(
      <div className="card" style={{maxWidth:480}}>
        <small>Loading Support...</small>
      </div>
      )}

    {!loading && !user && (
      <div className="card" style={{maxWidth:480}}>
        <AccountGate
        title = "Sign in to view your Support Tickets"
        message = "You need to be signed in to view and manage your support tickets. Please sign in or create an account to access this feature."
        />
      </div>
    )}     

    {user && (
        <div className="card" style={{ maxWidth: 480 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="avatar">{user.username[0]?.toUpperCase() ?? "U"}</div>
            <h2>{user.username}</h2>
          </div>

          <div className="grid" style={{ marginTop: 8, marginBottom: 0 }}>
            <div className="card kpi" style={{ background: "var(--bg)" }}>
              <small>Open tickets</small>
              <strong>{openCount}</strong>
            </div>
          </div>

          <small>Area: {user.area || "Global Community"}</small>

          {error && <span className="err">{error}</span>}

          {/* New ticket form */}
          <form
            onSubmit={handleAddTicket}
            style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}
          >
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              disabled={busy}
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your problem"
              disabled={busy}
            />
            <button type="submit" disabled={busy}>
              {busy ? "Working…" : "Submit ticket"}
            </button>
          </form>

          {/* Ticket list */}
          <h3 style={{ marginTop: 16 }}>Your tickets</h3>
          {tickets.length === 0 && <small>No tickets yet.</small>}
          {tickets.map((t) => (
            <div key={t.id} className="card" style={{ marginTop: 8 }}>
              <strong>{t.subject}</strong>
              <p>{t.message}</p>
              <small>Status: {t.status}</small>
              <button
                type="button"
                className="btn-danger"
                onClick={() => handleDelete(t.id)}
                disabled={busy}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}



