/* Dates arrive as local time without a zone, e.g. "2026-12-21T15:00:00" or "2026-12-18 10:00:00". */
export const parse = s => { const d = s ? new Date(String(s).replace(" ", "T")) : null; return d && !isNaN(d) ? d : null; };
const pad = n => String(n).padStart(2, "0");
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const fmtDate = s => { const d = parse(s); return d ? d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }) }) : "No date"; };
export const fmtTime = s => { const d = parse(s); return d ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : ""; };
export const fmtDT = s => (parse(s) ? `${fmtDate(s)}, ${fmtTime(s)}` : "No date");
export const eventWhen = e => (e.time_explicit ? fmtDT(e.datetime) : fmtDate(e.datetime));

export function relative(s, now) {
  const d = parse(s); if (!d) return "";
  const min = Math.round((d - now) / 60000), a = Math.abs(min);
  if (a < 1) return "now";
  const t = a < 60 ? `${a} min` : a < 1440 ? `${Math.round(a / 60)} h` : `${Math.round(a / 1440)} day${Math.round(a / 1440) === 1 ? "" : "s"}`;
  return min > 0 ? `in ${t}` : `${t} ago`;
}

/** The last moment an item is still on time. A date without a time runs to the end of that day. */
const endOfDay = s => { const d = parse(s); if (d) d.setHours(23, 59, 59); return d; };
const byTime = f => (a, b) => (parse(f(a)) || Infinity) - (parse(f(b)) || Infinity);

export function eventState(e, now) {
  if (e.status === "Completed") return "done";
  const end = e.time_explicit ? parse(e.datetime) : endOfDay(e.datetime);
  if (!end) return "upcoming";
  if (end < now) return e.date_type === "Meeting" ? "held" : "overdue";
  return end - now < 864e5 ? "soon" : "upcoming";
}
export function taskState(t, now) {
  if (t.status === "Completed") return "done";
  const end = endOfDay(t.due_date && `${t.due_date}T00:00:00`);
  if (!end) return "pending";
  return end < now ? "overdue" : end - now < 864e5 ? "soon" : "pending";
}
export function reminderState(r, now) {
  if (r.status === "Dismissed") return "dismissed";
  if (parse(r.event_datetime) <= now) return "passed";
  if (r.status === "Sent") return "sent";
  return parse(r.reminder_datetime) <= now ? "due" : "scheduled";
}
/** Empty when the date is usable. */
export const dateProblem = d => (/^20\d\d-/.test(d) ? "" : "Check the year");
export const STATE = {
  upcoming: ["Upcoming", "brand"], soon: ["Within 24 h", "warn"], held: ["Held", "gray"], overdue: ["Overdue", "bad"],
  done: ["Done", "ok"], pending: ["Pending", "info"], due: ["Due now", "bad"], scheduled: ["Scheduled", "brand"],
  sent: ["Sent", "ok"], dismissed: ["Dismissed", "gray"], passed: ["Passed", "gray"],
};
export const CATEGORY = { Meeting: "brand", Deadline: "warn", Task: "info", "Follow-up": "violet", General: "gray" };
export const sortEvents = l => [...l].sort(byTime(e => e.datetime));
export const sortTasks = l => [...l].sort(byTime(t => t.due_date && `${t.due_date}T00:00:00`));
export const matches = (q, ...f) => { const s = q.trim().toLowerCase(); return !s || f.some(x => String(x || "").toLowerCase().includes(s)); };
