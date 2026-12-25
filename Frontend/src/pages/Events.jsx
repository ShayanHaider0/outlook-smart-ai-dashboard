import { Bell, BellOff, Plus } from "lucide-react";
import { eventState, eventWhen, fmtDT, matches, sortEvents } from "../lib";
import { useAuth } from "../auth";
import { useStore } from "../store";
import { Btn, Card, Empty, Filters, Gone, Load, Row, State } from "../ui";
import { EventForm } from "../forms";
import { useList } from "./useList";

/** Meetings and deadlines share one screen; only the wording differs. */
export default function Events({ type }) {
  const { events, reminders, now } = useStore();
  const { canEdit } = useAuth();
  const meeting = type === "Meeting";
  const { f, setF, open, setOpen, adding, setAdding, q, setQ } = useList("open");
  const mine = sortEvents((events || []).filter(e => e.date_type === type));
  const past = meeting ? "held" : "overdue";
  const is = { open: e => ["upcoming", "soon", ...(meeting ? [] : ["overdue"])].includes(eventState(e, now)), [past]: e => eventState(e, now) === past, done: e => e.status === "Completed", all: () => true };
  const pick = is[f] || is.all;
  const rows = mine.filter(e => pick(e) && matches(q, e.title, e.location, e.notes, (e.participants || []).join(" ")));
  const label = { open: meeting ? "Upcoming" : "Open", held: "Held", overdue: "Overdue", done: "Done", all: "All" };
  const current = open && mine.find(e => String(e.event_id) === open);
  const bell = e => {
    const r = (reminders || []).find(x => x.event_id === e.event_id && x.status !== "Dismissed");
    return r ? <span className="bell on" title={`Reminder ${fmtDT(r.reminder_datetime)}`}><Bell size={15} /><span className="sr">Reminder set</span></span>
      : <span className="bell" title={e.time_explicit ? "No reminder" : "No reminder: time is missing"}><BellOff size={15} /><span className="sr">No reminder</span></span>;
  };
  return (
    <>
      <div className="page-head"><h1>{type}s</h1>{canEdit && <Btn className="primary" icon={Plus} onClick={() => setAdding(true)}>New {type.toLowerCase()}</Btn>}</div>
      <Filters options={Object.keys(is).map(k => [k, label[k], events ? mine.filter(is[k]).length : undefined])} value={f} onChange={setF} q={q} onSearch={setQ} />
      <Card><Load lists={["events"]} rows={6}>{() => rows.length === 0 ? <Empty>{q ? "No matches" : `No ${type.toLowerCase()}s here`}</Empty> :
        rows.map(e => <Row key={e.event_id} title={e.title} dim={e.status === "Completed"}
          sub={[eventWhen(e), e.location]}
          end={<>{is.open(e) && bell(e)}<State value={eventState(e, now)} /></>} onClick={() => setOpen(e.event_id)} />)}</Load></Card>
      {adding && canEdit && <EventForm type={type} onClose={() => setAdding(false)} />}
      {open && events && !current && <Gone onClose={() => setOpen(null)} />}
      {current && <EventForm key={open} type={type} item={current} onClose={() => setOpen(null)} />}
    </>
  );
}
