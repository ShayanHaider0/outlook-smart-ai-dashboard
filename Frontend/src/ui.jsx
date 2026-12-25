import { useEffect, useRef } from "react";
import { AlertTriangle, Inbox, Loader2, Search, X } from "lucide-react";
import { STATE } from "./lib";
import { useBusy, useStore } from "./store";

export const Badge = ({ tone = "gray", children }) => <span className={`badge ${tone}`}>{children}</span>;
export const State = ({ value }) => <Badge tone={STATE[value][1]}>{STATE[value][0]}</Badge>;
export const Empty = ({ children }) => <div className="empty"><Inbox size={26} /><div>{children}</div></div>;

export function Btn({ icon: Icon, busy, children, className = "", ...p }) {
  return <button type="button" className={`btn ${className}`} {...p} disabled={busy || p.disabled}>{busy ? <Loader2 size={16} className="spin" /> : Icon && <Icon size={16} />}{children}</button>;
}

/** Placeholder while loading, message with retry on failure, otherwise the content. */
export function Load({ lists, rows = 4, children }) {
  const store = useStore();
  const [busy, run] = useBusy();
  const failed = lists.find(k => !store[k] && store.errors[k]);
  if (failed) {
    return (
      <div className="empty" role="alert"><AlertTriangle size={26} /><div>{store.errors[failed]}</div>
        <Btn busy={busy} onClick={() => run(store.reload)}>Try again</Btn></div>
    );
  }
  if (lists.some(k => !store[k])) return <div className="skel" aria-label="Loading" aria-busy="true">{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>;
  return children();
}

export function Card({ title, action, children }) {
  return <section className="card">{title && <div className="card-h"><h2>{title}</h2>{action}</div>}{children}</section>;
}

/** One line in any list. The whole line opens the item; `sub` may be a list of short parts that never break in the middle. */
export function Row({ lead, title, sub, end, onClick, dim, stack }) {
  return (
    <div className={`li ${dim ? "dim" : ""} ${stack ? "stack" : ""}`}>
      {lead}
      <button type="button" className="li-main" onClick={onClick}><span className="li-title" dir="auto">{title}</span><span className="li-sub">{[sub].flat().filter(Boolean).map((x, i) => <span key={i}>{x}</span>)}</span></button>
      <div className="li-end">{end}</div>
    </div>
  );
}

export function Filters({ options, value, onChange, q, onSearch }) {
  return (
    <div className="toolbar">
      <div className="chips">{options.map(([id, label, n]) => <button type="button" key={id} aria-pressed={value === id} className={`chip ${value === id ? "on" : ""}`} onClick={() => onChange(id)}>{label}{n !== undefined && <span>{n}</span>}</button>)}</div>
      <label className="search"><Search size={16} /><input type="search" aria-label="Search" placeholder="Search" value={q} onChange={e => onSearch(e.target.value)} /></label>
    </div>
  );
}

/** Centre window on a computer, bottom sheet on a phone. */
export function Modal({ title, onClose, children, footer }) {
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    if (!box.current.contains(document.activeElement)) box.current.focus();
    const key = e => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab") return;
      const f = box.current.querySelectorAll("button:not(:disabled), input, select, textarea");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; before?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <div className="modal-h"><h2 dir="auto">{title}</h2><button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
}

export const Gone = ({ onClose }) => <Modal title="Not found" onClose={onClose} footer={<Btn onClick={onClose}>Close</Btn>}><p className="muted">This item no longer exists.</p></Modal>;

export const Field = ({ label, full, children }) => <label className={`f ${full ? "full" : ""}`}><span>{label}</span>{children}</label>;
