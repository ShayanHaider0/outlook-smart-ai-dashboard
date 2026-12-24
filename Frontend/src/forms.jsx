import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Mail, RotateCcw, Trash2 } from "lucide-react";
import { api } from "./api";
import { ymd } from "./lib";
import { useBusy, useStore } from "./store";
import { Btn, Field, Modal } from "./ui";

// Opening the keyboard at once would cover the form on a phone.
const typing = !window.matchMedia("(pointer: coarse)").matches;

/** Shared window for adding and editing. `item` is null for a new one. */
function Editor({ name, item, itemId, body, check, create, update, remove, onClose, children }) {
  const { act } = useStore();
  const nav = useNavigate();
  const [busy, run] = useBusy();
  const [err, setErr] = useState("");
  const [ask, setAsk] = useState(null); // "delete" or "discard"
  const [before] = useState(() => JSON.stringify(body()));
  const changed = () => JSON.stringify(body()) !== before;
  const go = (fn, msg) => run(async () => { if (await act(fn, msg)) onClose(); });
  const valid = () => { const problem = check(); setErr(problem); return !problem; };
  const save = e => {
    e.preventDefault();
    if (valid()) go(() => (item ? update(itemId, body()) : create(body())), item ? "Saved" : `${name} added`);
  };
  const done = item?.status === "Completed";
  const toggleDone = () => {
    const status = done ? "Pending" : "Completed";
    if (!changed()) go(() => update(itemId, { status }), done ? "Re-opened" : "Marked as done");
    else if (valid()) go(() => update(itemId, { ...body(), status }), done ? "Saved and re-opened" : "Saved and marked as done");
  };
  const leave = () => (changed() ? setAsk("discard") : onClose());
  const thing = name.toLowerCase();
  return (
    <Modal title={item ? `Edit ${thing}` : `New ${thing}`} onClose={leave} footer={ask ? <>
      <span className="grow">{ask === "delete" ? `Delete this ${thing}?` : "Discard changes?"}</span>
      <Btn onClick={() => setAsk(null)}>{ask === "delete" ? "Keep" : "Keep editing"}</Btn>
      {ask === "delete" ? <Btn className="danger" busy={busy} onClick={() => go(() => remove(itemId), "Deleted")}>Delete</Btn>
        : <Btn className="danger" onClick={onClose}>Discard</Btn>}
    </> : <>
      {item && <Btn icon={Trash2} aria-label="Delete" className="push" onClick={() => setAsk("delete")} />}
      {item && <Btn icon={done ? RotateCcw : CheckCircle2} busy={busy} onClick={toggleDone}>{done ? "Re-open" : "Mark done"}</Btn>}
      <Btn className="primary" type="submit" form="editor" busy={busy}>Save</Btn>
    </>}>
      <form id="editor" className="form" onSubmit={save} noValidate>
        {children}
        {item?.email_id && <Btn icon={Mail} className="full" onClick={() => nav(`/emails?open=${encodeURIComponent(item.email_id)}`)}>Open source email</Btn>}
        {err && <p className="err full" role="alert">{err}</p>}
      </form>
    </Modal>
  );
}

export function EventForm({ type, item, onClose }) {
  const [f, setF] = useState(() => ({
    title: item?.title || "", date: item?.date || ymd(new Date()), time: item?.time || "", location: item?.location || "",
    participants: (item?.participants || []).join(", "), notes: item?.notes || "",
  }));
  const on = k => ({ value: f[k], onChange: e => setF(x => ({ ...x, [k]: e.target.value })) });
  const meeting = type === "Meeting";
  return (
    <Editor name={type} item={item} itemId={item?.event_id} create={api.createEvent} update={api.updateEvent} remove={api.deleteEvent} onClose={onClose}
      check={() => (!f.title.trim() ? "Title is required" : !f.date ? "Date is required" : meeting && !f.time ? "Time is required" : "")}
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
  const [text, setText] = useState(item?.task_text || "");
  const [due, setDue] = useState(item?.due_date || "");
  return (
    <Editor name="Task" item={item} itemId={item?.task_id} create={api.createTask} update={api.updateTask} remove={api.deleteTask} onClose={onClose}
      check={() => (text.trim() ? "" : "Task is required")} body={() => ({ task_text: text.trim(), due_date: due || null })}>
      <Field label="Task" full><textarea rows={3} maxLength={500} autoFocus={typing && !item} value={text} onChange={e => setText(e.target.value)} /></Field>
      <Field label="Due date" full><input type="date" value={due} onChange={e => setDue(e.target.value)} /></Field>
    </Editor>
  );
}
