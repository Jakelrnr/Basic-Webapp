import { useEffect, useState } from "react";
import AccountGate from "../components/AccountGate";
import {
  cancelBooking,
  createBooking,
  getBookings,
  getBookingServices,
  getMe,
  type Booking,
  type BookingService,
  type MeUser,
} from "../lib/api";

const TIME_SLOTS = ["09:30", "11:00", "14:00", "16:00"];

export default function BookingsPage() {
  const [services, setServices] = useState<BookingService[]>([]);
  const [user, setUser] = useState<MeUser | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedService, setSelectedService] = useState("");
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86_400_000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadBookings() {
    try {
      const res = await getBookings();
      setBookings(res.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const svcRes = await getBookingServices();
        if (!active) return;
        setServices(svcRes.services);
        if (svcRes.services.length > 0) {
          setSelectedService((prev) => prev || svcRes.services[0].name);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load services");
      }

      try {
        const me = await getMe();
        if (!active) return;
        setUser(me);
        const res = await getBookings();
        if (active) setBookings(res.bookings);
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

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !bookingDate || !timeSlot) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createBooking({
        service_name: selectedService,
        booking_date: bookingDate,
        time_slot: timeSlot,
        notes,
      });
      setNotes("");
      setNotice(`Booked ${selectedService} for ${bookingDate} at ${timeSlot}.`);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create booking");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel(id: number) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await cancelBooking(id);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel booking");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Bookings</h1>

      {error && (
        <div className="card" style={{ marginBottom: 12 }}>
          <span className="err">{error}</span>
        </div>
      )}

      {notice && (
        <div className="card" style={{ marginBottom: 12 }}>
          <span className="up">{notice}</span>
        </div>
      )}

      <div className="grid">
        {services.map((svc) => {
          const active = selectedService === svc.name;
          return (
            <div
              key={svc.id}
              className="card"
              style={{
                borderColor: active ? "var(--ac)" : "var(--bd)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <h3>{svc.name}</h3>
                <small>{svc.duration}</small>
              </div>
              <small style={{ lineHeight: 1.45 }}>{svc.description}</small>
              <span className="up" style={{ fontSize: 12 }}>
                {svc.estimated_savings}
              </span>
              <button
                type="button"
                className={active ? "" : "btn-secondary"}
                onClick={() => setSelectedService(svc.name)}
              >
                {active ? "Selected" : "Select service"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="grid two">
        <div className="card">
          <h3>Reserve a Session</h3>
          {loading ? (
            <small>Checking session…</small>
          ) : user ? (
            <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <small>Service</small>
                <select value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.name}>
                      {svc.name}
                    </option>
                  ))}
                </select>
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <small>Date</small>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                  />
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <small>Time slot</small>
                  <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <small>Notes (optional)</small>
                <input
                  type="text"
                  placeholder="Anything you'd like the advisor to focus on"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>

              <button type="submit" disabled={busy}>
                {busy ? "Booking…" : "Confirm Booking"}
              </button>
            </form>
          ) : (
            <AccountGate
              title="Account required to book"
              message="Anyone can browse available energy & footprint sessions, but you need an account to reserve a slot."
            />
          )}
        </div>

        <div className="card">
          <h3>Your Bookings</h3>
          {loading ? (
            <small>Loading…</small>
          ) : !user ? (
            <AccountGate
              compact
              title="Sign in to view your bookings"
              message="Your upcoming and past appointments are saved to your account."
            />
          ) : bookings.length === 0 ? (
            <small>No bookings yet. Select a service and reserve a time slot.</small>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "var(--bg)",
                    border: "1px solid var(--bd)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{b.service_name}</div>
                    <small>
                      {b.booking_date} at {b.time_slot} · {b.status}
                    </small>
                    {b.notes && (
                      <div>
                        <small>{b.notes}</small>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-danger"
                    disabled={busy}
                    onClick={() => handleCancel(b.id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
