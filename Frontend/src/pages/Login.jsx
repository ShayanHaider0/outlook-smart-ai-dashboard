import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { LIVE, api } from "../api";
import { useBusy } from "../store";
import { Btn, Field } from "../ui";

const DEMO_USERS = ["Admin", "Manager", "Viewer"];
const DEMO_PASSWORD = "Demo@2026";

export default function Login({ onDone }) {
  const [f, setF] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, run] = useBusy();
  const on = k => ({ value: f[k], onChange: e => setF(x => ({ ...x, [k]: e.target.value })) });
  const submit = e => {
    e.preventDefault();
    const body = { username: f.username.trim(), password: f.password };
    if (!body.username || !body.password) setErr("Enter your username and password");
    else run(async () => { setErr(""); try { onDone(await api.login(body)); } catch (x) { setErr(x.message); } });
  };
  return (
    <main className="login">
      <form className="card" onSubmit={submit} noValidate>
        <img src="./favicon.svg" alt="" width="52" height="52" />
        <h1>ORBIT</h1>
        <p className="muted">Smart AI Dashboard</p>
        <Field label="Username"><input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={100} {...on("username")} /></Field>
        <Field label="Password"><span className="pass"><input name="password" type={show ? "text" : "password"} autoComplete="current-password" maxLength={200} {...on("password")} />
          <button type="button" className="icon-btn" aria-label={show ? "Hide password" : "Show password"} onClick={e => { e.preventDefault(); setShow(!show); }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></Field>
        {err && <p className="err" role="alert">{err}</p>}
        <Btn className="primary" type="submit" busy={busy}>Sign in</Btn>
        {!LIVE && (
          <div className="demo-box">
            <b>Demo accounts</b><span>Password for all: {DEMO_PASSWORD}</span>
            <div>{DEMO_USERS.map(u => <Btn key={u} disabled={busy} aria-pressed={f.username === u.toLowerCase()} onClick={() => { setF({ username: u.toLowerCase(), password: DEMO_PASSWORD }); setErr(""); }}>{u}</Btn>)}</div>
          </div>
        )}
      </form>
    </main>
  );
}
