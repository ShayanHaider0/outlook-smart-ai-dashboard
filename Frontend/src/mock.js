/* Sample backend used until the real one is ready. Same addresses, same fields
   (API_CONTRACT.md), same reminder rules as AI_Development/reminders. */
import { hm, parse, ymd } from "./lib";

const KEY = "orbit-sample-v1";
const now = new Date();
const at = (days, h, m = 0) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; };
const inMin = n => { const d = new Date(now.getTime() + n * 60000); d.setSeconds(0, 0); return d; };
const iso = d => `${ymd(d)}T${hm(d)}:00`;
const nice = d => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const clock = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const OFFSET = { Meeting: 30 * 60000, Deadline: 24 * 3600000 };
let n = 0;
const newId = p => `${p}-${Date.now().toString(36)}${(n++).toString(36)}`;

const reminderFor = e => ({
  reminder_id: newId("rem"), event_id: e.event_id, event_type: e.date_type, event_text: e.title,
  event_datetime: e.datetime, reminder_datetime: iso(new Date(parse(e.datetime) - OFFSET[e.date_type])), status: "Pending",
});

function seed() {
  const db = { emails: [], events: [], tasks: [], reminders: [] };
  const mail = (subject, sender_name, received, category, body, dates = [], tasks = []) => {
    const email_id = `SAMPLE${String(db.emails.length + 1).padStart(3, "0")}`;
    db.emails.push({
      email_id, subject, sender_name, sender_email: `${sender_name.toLowerCase().replace(/\W+/g, ".")}@example.com`,
      body, received_time: iso(received).replace("T", " "), category,
    });
    for (const [date_type, d, timed = true, extra = {}] of dates) {
      const e = {
        event_id: newId("evt"), email_id, date_type, title: subject, date: ymd(d), time: timed ? hm(d) : null,
        datetime: timed ? iso(d) : `${ymd(d)}T00:00:00`, time_explicit: timed, location: "", participants: [], notes: "", status: "Pending", ...extra,
      };
      db.events.push(e);
      if (timed && d > now) db.reminders.push(reminderFor(e));
    }
    for (const [task_text, due, status = "Pending"] of tasks) db.tasks.push({ task_id: newId("tsk"), email_id, task_text, due_date: due ? ymd(due) : null, status });
  };
  const soon = inMin(25), review = at(1, 15), ds = at(2, 23, 59), cls = at(4, 0), sup = at(6, 11), late = at(-1, 17), held = at(-2, 14), rep = inMin(30 * 60);
  mail("Dashboard Demo Call", "Ayesha", inMin(-190), "Meeting", `Let's meet today at ${clock(soon)} for a short call on the dashboard screens.\n\nPlease prepare the latest screens before the call.`, [["Meeting", soon, true, { location: "Online" }]], [["Please prepare the latest screens before the call.", now]]);
  mail("Project Review Meeting", "Ahmed", at(-1, 10), "Meeting", `Let's meet on ${nice(review)} at 3 PM to review our AI dashboard progress. Please prepare the model evaluation results.`, [["Meeting", review, true, { location: "Lab 2", participants: ["Ahmed", "Sana"] }]], [["Please prepare the model evaluation results.", review]]);
  mail("Assignment Submission Deadline", "Professor", at(-1, 9), "Deadline", `Submit your Data Visualization assignment by ${nice(ds)} at 11:59 PM. Late submissions will not be accepted.`, [["Deadline", ds]], [["Submit your Data Visualization assignment.", ds]]);
  mail("Progress Report", "Project Office", at(-2, 12), "Deadline", `The progress report is due by ${nice(rep)} at ${clock(rep)}.`, [["Deadline", rep]]);
  mail("Complete AI Classification Module", "Bilal", at(-2, 8), "Task", `Please complete the email classification model by ${nice(cls)}. We need it for backend integration.`, [["Deadline", cls, false]], [["Please complete the email classification model.", cls]]);
  mail("Supervisor Meeting", "Supervisor Office", at(-3, 16), "Meeting", `The next supervisor meeting is on ${nice(sup)} at 11 AM.\n\nWe must prepare the presentation.`, [["Meeting", sup, true, { location: "Faculty Room" }]], [["We must prepare the presentation.", sup]]);
  mail("Requirements Document", "Project Office", at(-6, 11), "Deadline", `Submit the signed requirements document by ${nice(late)} at 5 PM.`, [["Deadline", late]], [["Submit the signed requirements document.", late]]);
  mail("Kick-off Meeting", "Ahmed", at(-7, 10), "Meeting", `The kick-off meeting is on ${nice(held)} at 2 PM.`, [["Meeting", held, true, { location: "Lab 1" }]], [["Confirm your attendance.", held, "Completed"]]);
  mail("Follow-up on Database Integration", "Bilal", at(-1, 7), "Follow-up", "Following up on our previous discussion. Please let me know if the database integration is completed.", [], [["Please let me know if the database integration is completed.", null]]);
  mail("Welcome to the Team", "HR", at(-8, 15), "General", "Welcome to the project team. We are excited to work with you.");
  db.day = ymd(now);
  return db;
}

let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* blocked storage */ }
if (!db || db.day !== ymd(now)) db = seed(); // fresh dates every day
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* private mode */ } };

const TABLE = { emails: "email_id", events: "event_id", tasks: "task_id", reminders: "reminder_id" };

/** The backend works these out from date and time; the screens never send them. */
function finishEvent(e) {
  e.time = e.time || null;
  e.time_explicit = !!e.time;
  e.datetime = `${e.date}T${e.time || "00:00"}:00`;
  const old = db.reminders.find(r => r.event_id === e.event_id);
  if (old && e.status !== "Completed" && old.event_datetime === e.datetime) { old.event_text = e.title; return; }
  db.reminders = db.reminders.filter(r => r.event_id !== e.event_id);
  if (e.time_explicit && e.status !== "Completed" && parse(e.datetime) - OFFSET[e.date_type] > Date.now()) db.reminders.push(reminderFor(e));
}

/* Sample sign-in only: the real check belongs to the backend. */
const USER = "orbit-sample-user";
const PEOPLE = { admin: "Administrator", manager: "Project Manager", viewer: "Director (read only)" };
let me = null;
try { me = localStorage.getItem(USER); } catch { /* blocked storage */ }
const setMe = v => { me = v; try { if (v) localStorage.setItem(USER, v); else localStorage.removeItem(USER); } catch { /* private mode */ } };
function auth(path, body) {
  if (path === "/auth/login") {
    const name = body.username.toLowerCase();
    if (!Object.hasOwn(PEOPLE, name) || body.password !== "Demo@2026") throw Object.assign(new Error("Wrong username or password"), { status: 401 });
    setMe(name);
  }
  if (path === "/auth/logout") return setMe(null);
  if (!Object.hasOwn(PEOPLE, me || "")) throw Object.assign(new Error("Sign in first"), { status: 401 });
  return { username: me, full_name: PEOPLE[me], role: me };
}

export async function mock(method, path, body) {
  if (path === "/auth/session") return auth(path);
  await new Promise(r => setTimeout(r, method === "GET" ? 150 : 200));
  if (path.startsWith("/auth/")) return auth(path, body);
  const [, table, rawId] = path.split("/");
  const key = TABLE[table];
  if (path === "/emails/sync") return { new: 0 };
  if (method === "GET") return structuredClone(db[table]);
  if (me === "viewer") throw new Error("Your account can only view");
  let row;
  if (method === "POST") {
    row = { [key]: newId(table.slice(0, 3)), email_id: null, status: "Pending", ...body };
    db[table].push(row);
  } else {
    row = db[table].find(x => x[key] === decodeURIComponent(rawId));
    if (!row) throw new Error("This item no longer exists");
    if (method === "DELETE") {
      db[table] = db[table].filter(x => x !== row);
      if (table === "events") db.reminders = db.reminders.filter(r => r.event_id !== row.event_id);
      save();
      return null;
    }
    Object.assign(row, body);
  }
  if (table === "events") finishEvent(row);
  save();
  return structuredClone(row);
}
