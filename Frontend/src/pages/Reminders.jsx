import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { fmtDT, matches, parse, relative, reminderState } from "../lib";
import { useAuth } from "../auth";
import { useBusy, useStore } from "../store";
import { Btn, Card, Empty, Filters, Load, Row, State } from "../ui";
import { useList } from "./useList";

function Dismiss({ id }) {
  const { act } = useStore();
  const [busy, run] = useBusy();
  return <Btn busy={busy} onClick={() => run(() => act(() => api.updateReminder(id, { status: "Dismissed" }), "Dismissed"))}>Dismiss</Btn>;
}

export default function Reminders() {
  const { reminders, now } = useStore();
  const { canEdit } = useAuth();
  const canDismiss = r => canEdit && ["due", "sent"].includes(reminderState(r, now));
  const nav = useNavigate();
  const { f, setF, q, setQ } = useList("active");
  const active = r => ["due", "scheduled", "sent"].includes(reminderState(r, now));
  const is = { active, past: r => !active(r), all: () => true };
  const label = { active: "Active", past: "Past", all: "All" };
  const list = [...(reminders || [])].sort((a, b) => parse(a.reminder_datetime) - parse(b.reminder_datetime));
  const rows = list.filter(r => (is[f] || is.all)(r) && matches(q, r.event_text, r.event_type));
  return (
    <>
      <div className="page-head"><div><h1>Reminders</h1><p>Meetings 30 min before, deadlines 24 h before</p></div></div>
      <Filters options={Object.keys(is).map(k => [k, label[k], reminders ? list.filter(is[k]).length : undefined])} value={f} onChange={setF} q={q} onSearch={setQ} />
      <Card><Load lists={["reminders"]} rows={6}>{() => rows.length === 0 ? <Empty>{q ? "No matches" : "No reminders here"}</Empty> :
        rows.map(r => <Row stack={canDismiss(r)} key={r.reminder_id} title={r.event_text} dim={!active(r)}
          sub={[`${r.event_type} ${fmtDT(r.event_datetime)}`, `Reminder ${relative(r.reminder_datetime, now)}`]}
          end={<><State value={reminderState(r, now)} />{canDismiss(r) && <Dismiss id={r.reminder_id} />}</>}
          onClick={() => nav(`/${r.event_type === "Meeting" ? "meetings" : "deadlines"}?${r.event_id ? `open=${encodeURIComponent(r.event_id)}` : ""}`, { state: { opened: !!r.event_id } })} />)}</Load></Card>
    </>
  );
}
