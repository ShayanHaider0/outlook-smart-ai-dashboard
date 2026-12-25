import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { AlarmClock, Bell, CheckSquare, LayoutDashboard, LogOut, Mail, Moon, RefreshCw, Sun, Users } from "lucide-react";
import { LIVE, api } from "./api";
import { useAuth } from "./auth";
import { eventState, fmtTime, parse, relative, reminderState, taskState } from "./lib";
import { useBusy, useStore } from "./store";
import { Btn } from "./ui";

/** Reminders whose time has come stay on top of every screen until dismissed. */
function DueReminders() {
  const { reminders, now, act } = useStore();
  const { canEdit } = useAuth();
  const [busy, run] = useBusy();
  const due = (reminders || []).filter(r => r.status !== "Dismissed" && ["due", "sent"].includes(reminderState(r, now)));
  const next = [...due].sort((a, b) => parse(a.event_datetime) - parse(b.event_datetime)).slice(0, 1); // one at a time keeps phones usable
  return next.map(r => (
    <div className="due" role="alert" key={r.reminder_id}>
      <Bell size={18} />
      <div className="grow"><b dir="auto">{r.event_id ? <Link to={`/${r.event_type === "Meeting" ? "meetings" : "deadlines"}?open=${encodeURIComponent(r.event_id)}`} state={{ opened: true }}>{r.event_text}</Link> : r.event_text}</b><span>{r.event_type} {relative(r.event_datetime, now)} · {fmtTime(r.event_datetime)}</span>{due.length > 1 && <Link to="/reminders">{due.length - 1} more</Link>}</div>
      {canEdit && <Btn busy={busy} onClick={() => run(() => act(() => api.updateReminder(r.reminder_id, { status: "Dismissed" })))}>Dismiss</Btn>}
    </div>
  ));
}

/** Old data stays readable when a refresh fails, but the user is told. */
function Stale() {
  const store = useStore();
  const [busy, run] = useBusy();
  const k = Object.keys(store.errors).find(x => store.errors[x] && store[x]);
  return k ? <div className="due bad-line" role="alert"><div className="grow"><b>Not up to date</b><span>{store.errors[k]}</span></div><Btn busy={busy} onClick={() => run(store.reload)}>Try again</Btn></div> : null;
}

export default function Shell() {
  const { events, tasks, reminders, now, act } = useStore();
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");
  const [busy, run] = useBusy();
  const [leaving, leave] = useBusy();
  const { user, signOut, canEdit } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("orbit-theme", theme); } catch { /* private mode */ }
  }, [theme]);
  // A new screen starts at the top; going back returns to where the user was.
  const spots = useRef({});
  const back = useNavigationType() === "POP";
  useLayoutEffect(() => {
    window.scrollTo(0, back ? spots.current[pathname] || 0 : 0);
    const keep = () => { spots.current[pathname] = window.scrollY; };
    window.addEventListener("scroll", keep, { passive: true });
    return () => window.removeEventListener("scroll", keep);
  }, [pathname]); // eslint-disable-line

  const late = (events || []).filter(e => e.date_type === "Deadline" && eventState(e, now) === "overdue").length;
  const lateTasks = (tasks || []).filter(t => taskState(t, now) === "overdue").length;
  const dueNow = (reminders || []).filter(r => reminderState(r, now) === "due").length;
  const items = [
    ["/", LayoutDashboard, "Home"], ["/emails", Mail, "Emails"], ["/meetings", Users, "Meetings"],
    ["/deadlines", AlarmClock, "Deadlines", late], ["/tasks", CheckSquare, "Tasks", lateTasks], ["/reminders", Bell, "Reminders", dueNow],
  ];
  return (
    <div className="shell">
      <aside className="side">
        <div className="logo"><img src="./favicon.svg" alt="" width="34" height="34" /><div><b>ORBIT</b><small>Smart AI Dashboard</small></div></div>
        <nav aria-label="Main">{items.map(([to, Icon, label, n]) => (
          <NavLink key={to} to={to} end={to === "/"}><Icon size={19} /><span>{label}</span>{n > 0 && <em aria-label={`${n} waiting`}>{n}</em>}</NavLink>))}</nav>
      </aside>
      <div className="main">
        <header className="top">
          <b className="top-brand">ORBIT</b>
          {!LIVE && <span className="badge violet">Sample data</span>}
          <span className="push who">{user.full_name || user.username}</span>
          {canEdit && <Btn icon={RefreshCw} busy={busy} aria-label="Check mail" onClick={() => run(() => act(api.syncEmails, r => (r?.new ? `${r.new} new email${r.new === 1 ? "" : "s"}` : "No new emails")))}><span className="wide">Check mail</span></Btn>}
          <button type="button" className="icon-btn" aria-label="Switch theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button type="button" className="icon-btn" aria-label="Sign out" title={`Sign out ${user.full_name || user.username}`} disabled={leaving} onClick={() => leave(() => signOut().catch(e => act(() => { throw e; })))}><LogOut size={18} /></button>
        </header>
        <main><Stale />{pathname === "/" && <DueReminders />}<Outlet /></main>
      </div>
    </div>
  );
}
