import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

/** Filter, opened item and "new" window live in the address, so the phone's Back button closes a window. */
export function useList(first) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const put = (k, v, opts) => setParams(p => { const x = new URLSearchParams(p); if (v) x.set(k, v); else x.delete(k); return x; }, opts);
  const show = (k, v) => put(k, v, { state: { opened: true } });
  const close = k => (state?.opened ? nav(-1) : put(k, null, { replace: true }));
  return {
    f: params.get("f") || first, setF: v => put("f", v === first ? null : v, { replace: true }),
    open: params.get("open"), setOpen: v => (v ? show("open", v) : close("open")),
    adding: params.has("new"), setAdding: v => (v ? show("new", "1") : close("new")),
    q, setQ,
  };
}
