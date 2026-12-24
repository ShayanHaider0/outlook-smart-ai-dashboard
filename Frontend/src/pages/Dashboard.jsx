import { useNavigate } from "react-router-dom";
import { AlarmClock, AlertOctagon, CheckSquare, Mail, Users } from "lucide-react";
import { CATEGORY, eventState, eventWhen, fmtDT, parse, relative, reminderState, sortEvents, sortTasks, taskState, ymd } from "../lib";
import { useStore } from "../store";
import { Badge, Card, Empty, Load, Row, State } from "../ui";

function Kpi({ icon: Icon, tone, label, lists, value, sub, to }) {
  const store = useStore();
  const nav = useNavigate();
  const ready = lists.every(k => store[k]);
  return (
    <button type="button" className="card kpi" onClick={() => nav(to)}>
      <span className="k-top"><span className={`k-ic ${tone}`}><Icon size={16} /></span>{label}</span>
      <b>{ready ? value() : "–"}</b><small>{ready ? sub() : "\u00a0"}</small>
    </button>
  );
}

export default function Dashboard() {
  const { emails, events, tasks, reminders, now } = useStore();
  const nav = useNavigate();
  const show = to => nav(to, { state: { opened: true } }); // closing returns here
  const all = link => <button type="button" className="link" onClick={() => nav(link)}>See all</button>;
  const open = type => sortEvents(events.filter(e => e.date_type === type && ["upcoming", "soon"].includes(eventState(e, now))));
  const lateEvents = () => events.filter(e => e.date_type === "Deadline" && eventState(e, now) === "overdue");
  const openTasks = () => sortTasks(tasks.filter(t => t.status !== "Completed"));
  const lateTasks = () => tasks.filter(t => taskState(t, now) === "overdue");
  const today = ymd(now);
  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><p>{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div></div>
      <div className="kpis">
        <Kpi icon={Users} tone="brand" label="Meetings" lists={["events"]} value={() => open("Meeting").length} sub={() => `${open("Meeting").filter(e => e.date === today).length} today`} to="/meetings" />
        <Kpi icon={AlarmClock} tone="warn" label="Deadlines" lists={["events"]} value={() => open("Deadline").length} sub={() => `${open("Deadline").filter(e => parse(e.datetime) - now < 7 * 864e5).length} in 7 days`} to="/deadlines" />
        <Kpi icon={CheckSquare} tone="info" label="Open tasks" lists={["tasks"]} value={() => openTasks().length} sub={() => `${tasks.length - openTasks().length} done`} to="/tasks" />
        <Kpi icon={AlertOctagon} tone="bad" label="Overdue" lists={["events", "tasks"]} value={() => lateEvents().length + lateTasks().length} sub={() => "Past the due date"} to={events && !lateEvents().length ? "/tasks?f=overdue" : "/deadlines?f=overdue"} />
        <Kpi icon={Mail} tone="violet" label="Emails" lists={["emails"]} value={() => emails.length} sub={() => `${emails.filter(m => parse(m.received_time) && ymd(parse(m.received_time)) === today).length} today`} to="/emails" />
      </div>
      <div className="cols">
        <Card title="Next meetings" action={all("/meetings")}><Load lists={["events"]}>{() => open("Meeting").length === 0 ? <Empty>No upcoming meetings</Empty> :
          open("Meeting").slice(0, 4).map(e => <Row key={e.event_id} title={e.title} sub={[eventWhen(e), e.location]} end={<State value={eventState(e, now)} />} onClick={() => show(`/meetings?open=${encodeURIComponent(e.event_id)}`)} />)}</Load></Card>
        <Card title="Deadlines" action={all("/deadlines")}><Load lists={["events"]}>{() => { const l = [...lateEvents(), ...open("Deadline")]; return l.length === 0 ? <Empty>No open deadlines</Empty> :
          l.slice(0, 4).map(e => <Row key={e.event_id} title={e.title} sub={eventWhen(e)} end={<State value={eventState(e, now)} />} onClick={() => show(`/deadlines?open=${encodeURIComponent(e.event_id)}`)} />); }}</Load></Card>
        <Card title="Tasks" action={all("/tasks")}><Load lists={["tasks"]}>{() => openTasks().length === 0 ? <Empty>All tasks are done</Empty> :
          openTasks().slice(0, 4).map(t => <Row key={t.task_id} title={t.task_text} sub={t.due_date ? `Due ${eventWhen({ datetime: `${t.due_date}T00:00:00` })}` : "No due date"} end={<State value={taskState(t, now)} />} onClick={() => show(`/tasks?open=${encodeURIComponent(t.task_id)}`)} />)}</Load></Card>
        <Card title="Next reminders" action={all("/reminders")}><Load lists={["reminders"]}>{() => { const l = reminders.filter(r => ["due", "scheduled"].includes(reminderState(r, now))).sort((a, b) => parse(a.reminder_datetime) - parse(b.reminder_datetime)); return l.length === 0 ? <Empty>No reminders scheduled</Empty> :
          l.slice(0, 4).map(r => <Row key={r.reminder_id} title={r.event_text} sub={fmtDT(r.reminder_datetime)} end={<State value={reminderState(r, now)} />} onClick={() => (r.event_id ? show(`/${r.event_type === "Meeting" ? "meetings" : "deadlines"}?open=${encodeURIComponent(r.event_id)}`) : nav("/reminders"))} />); }}</Load></Card>
      </div>
      <Card title="Latest emails" action={all("/emails")}><Load lists={["emails"]}>{() => emails.length === 0 ? <Empty>No emails yet</Empty> :
        [...emails].sort((a, b) => parse(b.received_time) - parse(a.received_time)).slice(0, 4).map(m => <Row key={m.email_id} title={m.subject || "(No subject)"} sub={[m.sender_name, relative(m.received_time, now)]} end={<Badge tone={CATEGORY[m.category]}>{m.category}</Badge>} onClick={() => show(`/emails?open=${encodeURIComponent(m.email_id)}`)} />)}</Load></Card>
    </>
  );
}
