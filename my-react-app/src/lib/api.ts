import type { LoginCredentials } from "../types";
import { addTrace, patchTrace, type Trace } from "./inspector";

const USE_MOCK = false;
const API_URL = "http://localhost:8001";

let traceCounter = 0;

async function tracedFetch<T>(
  method: string,
  path: string,
  body?: unknown,
  fallbackError = "Request failed"
): Promise<T> {
  const url = `${API_URL}${path}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const trace: Trace = {
    id: ++traceCounter,
    time: new Date().toLocaleTimeString(),
    method,
    url: path,
    reqHeaders: headers,
    reqBody: body,
  };
  addTrace(trace);
  const t0 = performance.now();

  try {
    const res = await fetch(url, {
      method,
      credentials: "include",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    patchTrace(trace, {
      status: res.status,
      resBody: data,
      ms: Math.round(performance.now() - t0),
    });
    if (!res.ok) {
      throw new Error(typeof data?.detail === "string" ? data.detail : fallbackError);
    }
    return data as T;
  } catch (err) {
    if (!trace.status) {
      patchTrace(trace, {
        error: err instanceof Error ? err.message : "Network error (is backend running?)",
        ms: Math.round(performance.now() - t0),
      });
    }
    throw err;
  }
}

export async function login(credentials: LoginCredentials): Promise<void> {
  if (USE_MOCK) {
    if (credentials.password !== "Admin0801") throw new Error("Invalid credentials");
    return;
  }

  await tracedFetch("POST", "/api/login", credentials, "Invalid credentials");
}

export interface MeUser {
  id: number;
  username: string;
  email?: string;
  role: string;
  status?: string;
  co2eqkg?: number;
  target_co2eqkg?: number;
  area?: string | null;
  avatar_url?: string | null;
}

export async function getMe(): Promise<MeUser> {
  return tracedFetch<MeUser>("GET", "/api/me", undefined, "Not logged in");
}

export async function logout(): Promise<void> {
  await tracedFetch("POST", "/api/logout", undefined, "Logout failed");
}

export type Kpi = {
  authenticated?: boolean;
  total_kg: number;
  target_kg?: number;
  change_pct: number | null;
  area: string | null;
  area_avg_kg: number;
  rank: number | null;
  area_size: number;
  leaderboard: { rank: number; name: string; kg: number; you: boolean }[];
  trend: { month: string; kg: number }[];
  recent_logs?: { id: number; co2eqkg: number; note: string; logged_at: string }[];
};

export async function getKpi(): Promise<Kpi> {
  return tracedFetch<Kpi>("GET", "/api/kpi", undefined, "Couldn't load KPIs");
}

export async function addFootprintEntry(entry: {
  co2eqkg: number;
  note?: string;
  logged_at?: string;
}): Promise<{ ok: boolean; new_total_kg: number }> {
  return tracedFetch("POST", "/api/kpi/entry", entry, "Failed to log footprint");
}

export async function deleteFootprintEntry(entryId: number): Promise<{ ok: boolean; new_total_kg: number }> {
  return tracedFetch("DELETE", `/api/kpi/entry/${entryId}`, undefined, "Failed to delete entry");
}

export async function setKpiTarget(target_co2eqkg: number): Promise<{ ok: boolean; target_co2eqkg: number }> {
  return tracedFetch("POST", "/api/kpi/target", { target_co2eqkg }, "Failed to update target");
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export async function register(
  data: RegisterData
): Promise<{ success: boolean; username: string; status: string; message?: string }> {
  return tracedFetch("POST", "/api/register", data, "Registration failed");
}

export interface BookingService {
  id: string;
  name: string;
  duration: string;
  estimated_savings: string;
  description: string;
}

export interface Booking {
  id: number;
  service_name: string;
  booking_date: string;
  time_slot: string;
  notes: string;
  status: string;
  created_at: string;
}

export async function getBookingServices(): Promise<{ services: BookingService[] }> {
  return tracedFetch("GET", "/api/bookings/services", undefined, "Couldn't load booking services");
}

export async function getBookings(): Promise<{ bookings: Booking[] }> {
  return tracedFetch("GET", "/api/bookings", undefined, "Couldn't load bookings");
}

export async function createBooking(payload: {
  service_name: string;
  booking_date: string;
  time_slot: string;
  notes?: string;
}): Promise<{ ok: boolean; booking: Booking }> {
  return tracedFetch("POST", "/api/bookings", payload, "Failed to create booking");
}

export async function cancelBooking(bookingId: number): Promise<{ ok: boolean; deleted_id: number }> {
  return tracedFetch("DELETE", `/api/bookings/${bookingId}`, undefined, "Failed to cancel booking");
}

export type Ticket = {
  id:number;
  subject:string;
  message:string;
  status:string;
};

export async function listTickets(): Promise<Ticket[]> {
  return tracedFetch<Ticket[]>("GET", "/api/tickets", undefined, "Failed to fetch tickets");
}

export async function createTicket(data: { subject: string; message: string }): Promise<Ticket> {
  return tracedFetch<Ticket>("POST", "/api/tickets", data, "Failed to create ticket");
}

export async function deleteTicket(id: number): Promise<void> {
  await tracedFetch("DELETE", `/api/tickets/${id}`, undefined, "Failed to delete ticket");
}



