import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Mail, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { api } from "./api";
import { dateProblem, eventState, eventWhen, fmtDate, fmtDT, relative, taskState, ymd } from "./lib";
import { useAuth } from "./auth";
import { useBusy, useStore } from "./store";
import { Btn, Field, Modal, State } from "./ui";

// Opening the keyboard at once would cover the form on a phone.
const typing = !window.matchMedia("(pointer: coarse)").matches;

/** Shared window: shows an item first and turns into a form on Edit. `item` is null for a new one. */
function Editor({ name, item, itemId, heading, state, details, body, check, create, update, remove, onClose, children }) {
  const { act } = useStore();
  const { canEdit } = useAuth();
  const nav = useNavigate();
  const [busy, run] = useBusy();
  const [editing, setEditing] = useState(!item);
  const [err, setErr] = useState("");
  const [ask, setAsk] = useState(null); // "delete" or "discard"
  const [before] = useState(() => JSON.stringify(body()));
  const go = (fn, msg) => run(async () => { if (await act(fn, msg)) onClose(); });
  const save = e => {
    e.preventDefault();
    const problem = check();
    setErr(problem || "");
    if (!problem) go(() => (item ? update(itemId, body()) : create(body())), item ? "Saved" : r => `${name} added${r && name === "Meeting" && eventState(r, new Date()) === "held" ? " to Held" : ""}`);
  };
  const done = item?.status === "Completed";
  const leave = () => (editing && JSON.stringify(body()) !== before ? setAsk("discard") : onClose());
  const thing = name.toLowerCase();
  // Keys matter: without them React turns the pressed Edit button into Save and the form submits itself.
  const footer = ask ? <>
    <span className="grow">{ask === "delete" ? `Delete this ${thing}?` : "Discard changes?"}</span>
    <Btn key="keep" onClick={() => setAsk(null)}>{ask === "delete" ? "Keep" : "Keep editing"}</Btn>
    {ask === "delete" ? <Btn key="yes" className="danger" busy={busy} onClick={() => go(() => remove(itemId), "Deleted")}>Delete</Btn>
      : <Btn key="yes" className="danger" onClick={onClose}>Discard</Btn>}
  </> : editing ? <>
    <Btn key="cancel" onClick={leave}>Cancel</Btn>
    <Btn key="save" className="primary" type="submit" form="editor" busy={busy}>Save</Btn>
  </> : canEdit && <>
    <Btn key="delete" icon={Trash2} aria-label="Delete" className="push" onClick={() => setAsk("delete")} />
    <Btn key="edit" icon={Pencil} onClick={() => setEditing(true)}>Edit</Btn>
    <Btn key="done" className="primary" icon={done ? RotateCcw : CheckCircle2} busy={busy} onClick={() => go(() => update(itemId, { status: done ? "Pending" : "Completed" }), done ? "Re-opened" : "Marked as done")}>{done ? "Re-open" : "Mark done"}</Btn>
  </>;
  return (
    <Modal title={editing ? `${item ? "Edit" : "New"} ${thing}` : heading} onClose={leave} footer={footer}>
      {editing ? (
        <form id="editor" className="form" onSubmit={save} noValidate>
          {children}
          {err && <p className="err full" role="alert">{err}</p>}
        </form>
      ) : <>
        <div><State value={state} /></div>
        <dl className="kv">{details.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {item.email_id && <Btn icon={Mail} onClick={() => nav(`/emails?open=${encodeURIComponent(item.email_id)}`, { state: { opened: true } })}>Open source email</Btn>}
      </>}
    </Modal>
  );
}

export function EventForm({ type, item, onClose }) {
  const { reminders, now } = useStore();
  const reminder = item && (reminders || []).find(r => r.event_id === item.event_id && r.status !== "Dismissed");
  const [f, setF] = useState(() => ({
    title: item?.title || "", date: item?.date || ymd(new Date()), time: item?.time || "", location: item?.location || "",
    participants: (item?.participants || []).join(", "), notes: item?.notes || "",
  }));
  const on = k => ({ value: f[k], onChange: e => setF(x => ({ ...x, [k]: e.target.value })) });
  const meeting = type === "Meeting";
  return (
    <Editor name={type} item={item} itemId={item?.event_id} create={api.createEvent} update={api.updateEvent} remove={api.deleteEvent} onClose={onClose}
      heading={item?.title} state={item && eventState(item, now)} details={item ? [
        ["When", `${eventWhen(item)}${item.time_explicit ? ` (${relative(item.datetime, now)})` : ""}`], ["Location", item.location],
        ["Participants", (item.participants || []).join(", ")], ["Reminder", reminder ? fmtDT(reminder.reminder_datetime) : item.time_explicit ? "None" : "None, time is missing"], ["Notes", item.notes],
      ] : []}
      check={() => (!f.title.trim() ? "Title is required" : !f.date ? "Date is required" : dateProblem(f.date) || (meeting && !f.time ? "Time is required" : ""))}
      body={() => ({
        date_type: type, title: f.title.trim(), date: f.date, time: f.time || null, notes: f.notes.trim(),
        ...(meeting && { location: f.location.trim(), participants: f.participants.split(",").map(s => s.trim()).filter(Boolean) }),
      })}>
      <Field label="Title" full><input maxLength={200} autoFocus={typing && !item} {...on("title")} /></Field>
      <Field label="Date"><input type="date" {...on("date")} /></Field>
      <Field label={meeting ? "Time" : "Time (needed for a reminder)"}><input type="time" {...on("time")} /></Field>
      {meeting && <><Field label="Location"><input maxLength={200} {...on("location")} /></Field>
        <Field label="Participants (separate with commas)"><input {...on("participants")} /></Field></>}
      <Field label="Notes" full><textarea rows={3} maxLength={2000} {...on("notes")} /></Field>
    </Editor>
  );
}

export function TaskForm({ item, onClose }) {
  const { emails, now } = useStore();
  const [text, setText] = useState(item?.task_text || "");
  const [due, setDue] = useState(item?.due_date || "");
  return (
    <Editor name="Task" item={item} itemId={item?.task_id} create={api.createTask} update={api.updateTask} remove={api.deleteTask} onClose={onClose}
      heading={item?.task_text} state={item && taskState(item, now)} details={item ? [
        ["Due", item.due_date ? fmtDate(`${item.due_date}T00:00:00`) : "No due date"], ["From email", (emails || []).find(m => m.email_id === item.email_id)?.subject],
      ] : []}
      check={() => (!text.trim() ? "Task is required" : due && dateProblem(due))} body={() => ({ task_text: text.trim(), due_date: due || null })}>
      <Field label="Task" full><textarea rows={3} maxLength={500} autoFocus={typing && !item} value={text} onChange={e => setText(e.target.value)} /></Field>
      <Field label="Due date" full><input type="date" value={due} onChange={e => setDue(e.target.value)} /></Field>
    </Editor>
  );
}
