import { Plus } from "lucide-react";
import { api } from "../api";
import { fmtDate, matches, sortTasks, taskState } from "../lib";
import { useAuth } from "../auth";
import { useBusy, useStore } from "../store";
import { Btn, Card, Empty, Filters, Gone, Load, Row, State } from "../ui";
import { TaskForm } from "../forms";
import { useList } from "./useList";

function Tick({ task }) {
  const { act } = useStore();
  const [busy, run] = useBusy();
  const done = task.status === "Completed";
  return (
    <label className="tick"><input type="checkbox" aria-label={`Done: ${task.task_text}`} checked={busy ? !done : done} disabled={busy}
      onChange={() => run(() => act(() => api.updateTask(task.task_id, { status: done ? "Pending" : "Completed" }), done ? "Re-opened" : "Marked as done", () => api.updateTask(task.task_id, { status: task.status })))} /></label>
  );
}

const IS = {
  open: (t, now) => t.status !== "Completed", overdue: (t, now) => taskState(t, now) === "overdue",
  done: t => t.status === "Completed", all: () => true,
};
const LABEL = { open: "Open", overdue: "Overdue", done: "Done", all: "All" };

export default function Tasks() {
  const { tasks, emails, now } = useStore();
  const { canEdit } = useAuth();
  const { f, setF, open, setOpen, adding, setAdding, q, setQ } = useList("open");
  const list = sortTasks(tasks || []);
  const from = t => (emails || []).find(m => m.email_id === t.email_id)?.subject;
  const rows = list.filter(t => (IS[f] || IS.all)(t, now) && matches(q, t.task_text, from(t)));
  const current = open && list.find(t => String(t.task_id) === open);
  return (
    <>
      <div className="page-head"><h1>Tasks</h1>{canEdit && <Btn className="primary" icon={Plus} onClick={() => setAdding(true)}>New task</Btn>}</div>
      <Filters options={Object.keys(IS).map(k => [k, LABEL[k], tasks ? list.filter(t => IS[k](t, now)).length : undefined])} value={f} onChange={setF} q={q} onSearch={setQ} />
      <Card><Load lists={["tasks"]} rows={6}>{() => rows.length === 0 ? <Empty>{q ? "No matches" : "No tasks here"}</Empty> :
        rows.map(t => <Row key={t.task_id} lead={canEdit && <Tick task={t} />} title={t.task_text} dim={t.status === "Completed"}
          sub={t.due_date ? `Due ${fmtDate(`${t.due_date}T00:00:00`)}` : "No due date"}
          end={<State value={taskState(t, now)} />} onClick={() => setOpen(t.task_id)} />)}</Load></Card>
      {adding && canEdit && <TaskForm onClose={() => setAdding(false)} />}
      {open && tasks && !current && <Gone onClose={() => setOpen(null)} />}
      {current && <TaskForm key={open} item={current} onClose={() => setOpen(null)} />}
    </>
  );
}
