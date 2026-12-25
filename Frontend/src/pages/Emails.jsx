import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { CATEGORY, eventState, eventWhen, fmtDT, matches, parse, relative, taskState } from "../lib";
import { useAuth } from "../auth";
import { useBusy, useStore } from "../store";
import { Badge, Card, Empty, Field, Filters, Gone, Load, Modal, Row, State } from "../ui";
import { useList } from "./useList";

function EmailView({ mail, onClose }) {
  const { events, tasks, now, act } = useStore();
  const { canEdit } = useAuth();
  const go = useNavigate();
  const nav = to => go(to, { state: { opened: true } });
  const [busy, run] = useBusy();
  const found = (events || []).filter(e => e.email_id === mail.email_id);
  const todo = (tasks || []).filter(t => t.email_id === mail.email_id);
  return (
    <Modal title={mail.subject || "(No subject)"} onClose={onClose}>
      <p className="muted">{[mail.sender_name, mail.sender_email].filter(Boolean).join(" · ") || "Unknown sender"}<br />{fmtDT(mail.received_time)}</p>
      <div className="mail" dir="auto">{mail.body || "(No text)"}</div>
      <Field label={canEdit ? "AI category (change it if wrong)" : "AI category"}>
        <select value={mail.category || ""} disabled={busy || !canEdit} onChange={e => { const category = e.target.value; run(() => act(() => api.updateEmail(mail.email_id, { category }), "Category saved")); }}>
          {!mail.category && <option value="">Not set</option>}
          {[...new Set([mail.category, ...Object.keys(CATEGORY)])].filter(Boolean).map(c => <option key={c}>{c}</option>)}</select></Field>
      <h3>Found by AI</h3>
      {found.length + todo.length === 0 && <p className="muted">No dates or tasks</p>}
      {found.map(e => <Row key={e.event_id} title={`${e.date_type}: ${eventWhen(e)}`} sub={e.title} end={<State value={eventState(e, now)} />} onClick={() => nav(`/${e.date_type === "Meeting" ? "meetings" : "deadlines"}?open=${encodeURIComponent(e.event_id)}`)} />)}
      {todo.map(t => <Row key={t.task_id} title={t.task_text} sub="Task" end={<State value={taskState(t, now)} />} onClick={() => nav(`/tasks?open=${encodeURIComponent(t.task_id)}`)} />)}
    </Modal>
  );
}

export default function Emails() {
  const { emails, now } = useStore();
  const { f, setF, open, setOpen, q, setQ } = useList("All");
  const list = [...(emails || [])].sort((a, b) => parse(b.received_time) - parse(a.received_time));
  const rows = list.filter(m => (f === "All" || m.category === f) && matches(q, m.subject, m.sender_name, m.sender_email, m.body));
  const current = open && list.find(m => String(m.email_id) === open);
  return (
    <>
      <div className="page-head"><h1>Emails</h1></div>
      <Filters options={["All", ...Object.keys(CATEGORY)].map(c => [c, c, emails ? list.filter(m => c === "All" || m.category === c).length : undefined])} value={f} onChange={setF} q={q} onSearch={setQ} />
      <Card><Load lists={["emails"]} rows={6}>{() => rows.length === 0 ? <Empty>{q ? "No matches" : "No emails here"}</Empty> :
        rows.map(m => <Row key={m.email_id} title={m.subject || "(No subject)"} sub={[m.sender_name, relative(m.received_time, now)]} end={m.category && <Badge tone={CATEGORY[m.category]}>{m.category}</Badge>} onClick={() => setOpen(m.email_id)} />)}</Load></Card>
      {open && emails && !current && <Gone onClose={() => setOpen(null)} />}
      {current && <EmailView key={open} mail={current} onClose={() => setOpen(null)} />}
    </>
  );
}
