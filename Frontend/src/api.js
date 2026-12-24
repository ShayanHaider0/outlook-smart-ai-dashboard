/* The only file that talks to the backend. See API_CONTRACT.md for every field. */
export const LIVE = import.meta.env.MODE === "live";
const TIMEOUT_MS = 10000;
const SYNC_TIMEOUT_MS = 120000; // reading a large Outlook inbox takes longer

async function http(method, path, body) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), path === "/emails/sync" ? SYNC_TIMEOUT_MS : TIMEOUT_MS);
  try {
    const res = await fetch(`/api${path}`, {
      method,
      signal: ctl.signal,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { throw new Error("The server sent an unexpected reply"); }
    if (!res.ok) throw new Error(typeof data?.detail === "string" ? data.detail : `Server error ${res.status}`);
    return data;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("The server took too long to reply");
    if (e instanceof TypeError) throw new Error("Cannot reach the server");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Sample data is a separate file, so it is never downloaded in live mode.
const request = LIVE ? http : async (...a) => (await import("./mock")).mock(...a);
const list = async path => {
  const d = await request("GET", path);
  if (!Array.isArray(d)) throw new Error("The server sent an unexpected reply");
  return d;
};
const id = encodeURIComponent;

export const api = {
  emails: () => list("/emails"),
  events: () => list("/events"),
  tasks: () => list("/tasks"),
  reminders: () => list("/reminders"),
  syncEmails: () => request("POST", "/emails/sync"),
  updateEmail: (i, b) => request("PATCH", `/emails/${id(i)}`, b),
  createEvent: b => request("POST", "/events", b),
  updateEvent: (i, b) => request("PATCH", `/events/${id(i)}`, b),
  deleteEvent: i => request("DELETE", `/events/${id(i)}`),
  createTask: b => request("POST", "/tasks", b),
  updateTask: (i, b) => request("PATCH", `/tasks/${id(i)}`, b),
  deleteTask: i => request("DELETE", `/tasks/${id(i)}`),
  updateReminder: (i, b) => request("PATCH", `/reminders/${id(i)}`, b),
};
