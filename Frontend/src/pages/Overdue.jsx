import { useNavigate } from "react-router-dom";
import { eventState, eventWhen, fmtDate, sortEvents, sortTasks, taskState } from "../lib";
import { useStore } from "../store";
import { Card, Empty, Load, Row, State } from "../ui";

/** Everything past its due date in one place: deadlines first, then tasks. */
export default function Overdue() {
  const { events, tasks, now } = useStore();
  const go = useNavigate();
  const show = to => go(to, { state: { opened: true } });
  return (
    <>
      <div className="page-head"><h1>Overdue</h1></div>
      <Card><Load lists={["events", "tasks"]}>{() => {
        const late = sortEvents(events.filter(e => e.date_type === "Deadline" && eventState(e, now) === "overdue"));
        const todo = sortTasks(tasks.filter(t => taskState(t, now) === "overdue"));
        if (!late.length && !todo.length) return <Empty>Nothing is overdue</Empty>;
        return <>
          {late.map(e => <Row key={`e${e.event_id}`} title={e.title} sub={["Deadline", eventWhen(e)]} end={<State value="overdue" />} onClick={() => show(`/deadlines?open=${encodeURIComponent(e.event_id)}`)} />)}
          {todo.map(t => <Row key={`t${t.task_id}`} title={t.task_text} sub={["Task", fmtDate(`${t.due_date}T00:00:00`)]} end={<State value="overdue" />} onClick={() => show(`/tasks?open=${encodeURIComponent(t.task_id)}`)} />)}
        </>;
      }}</Load></Card>
    </>
  );
}
