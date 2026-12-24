import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { LIVE, api } from "./api";

const LISTS = ["emails", "events", "tasks", "reminders"];
const REFRESH_MS = 60000;
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

/** One shared copy of the data: screens open instantly and old data stays visible while refreshing. */
export function StoreProvider({ children }) {
  const [data, setData] = useState({ emails: null, events: null, tasks: null, reminders: null });
  const [errors, setErrors] = useState({});
  const [toasts, setToasts] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const seq = useRef(0);

  const reload = useCallback(async () => {
    const my = ++seq.current;
    // Each list loads on its own: one missing endpoint does not blank the other screens.
    await Promise.all(LISTS.map(async k => {
      try {
        const rows = await api[k]();
        if (my !== seq.current) return;
        setData(d => ({ ...d, [k]: rows }));
        setErrors(e => ({ ...e, [k]: null }));
      } catch (e) {
        if (my === seq.current) setErrors(x => ({ ...x, [k]: e.message }));
      }
    }));
    setNow(new Date());
  }, []);

  useEffect(() => {
    reload();
    const tick = setInterval(() => setNow(new Date()), 20000);
    const poll = LIVE ? setInterval(() => { if (!document.hidden) reload(); }, REFRESH_MS) : null;
    const wake = () => { if (!document.hidden) { setNow(new Date()); if (LIVE) reload(); } };
    document.addEventListener("visibilitychange", wake);
    return () => { clearInterval(tick); clearInterval(poll); document.removeEventListener("visibilitychange", wake); };
  }, [reload]);

  const toast = useCallback((text, bad = false, undo = null) => {
    const id = Math.random();
    setToasts(t => [...t.slice(-2), { id, text, bad, undo }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), bad || undo ? 6000 : 3000);
  }, []);

  /** Run a change, refresh, and report. `undo` adds an Undo button. Returns true when it worked. */
  const act = useCallback(async (fn, okText, undo) => {
    try {
      const r = await fn();
      await reload();
      if (okText) toast(typeof okText === "function" ? okText(r) : okText, false, undo);
      return true;
    } catch (e) {
      toast(e.message || "Something went wrong", true);
      return false;
    }
  }, [reload, toast]);

  return (
    <Ctx.Provider value={{ ...data, errors, now, reload, act }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map(t => <div key={t.id} className={`toast ${t.bad ? "bad" : ""}`}><span>{t.text}</span>{t.undo && <button type="button" onClick={() => { setToasts(x => x.filter(y => y.id !== t.id)); act(t.undo, "Undone"); }}>Undo</button>}</div>)}
      </div>
    </Ctx.Provider>
  );
}

/** Blocks double clicks on a button while its action runs. */
export function useBusy() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const run = useCallback(async fn => {
    if (lock.current) return undefined;
    lock.current = true; setBusy(true);
    try { return await fn(); } finally { lock.current = false; if (alive.current) setBusy(false); }
  }, []);
  return [busy, run];
}
