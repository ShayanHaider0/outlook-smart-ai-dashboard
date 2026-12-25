import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { LIVE, api } from "../api";
import { useBusy } from "../store";
import { Btn, Field } from "../ui";

const DEMO = { username: "manager", password: "Demo@2026" };

export default function Login({ onDone }) {
  const [f, setF] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, run] = useBusy();
  const on = k => ({ value: f[k], onChange: e => setF(x => ({ ...x, [k]: e.target.value })) });
  const enter = body => run(async () => {
    setErr("");
    try { onDone(await api.login(body)); } catch (e) { setErr(e.message); }
  });
  const submit = e => {
    e.preventDefault();
    const body = { username: f.username.trim(), password: f.password };
    if (!body.username || !body.password) setErr("Enter your username and password");
    else enter(body);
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
        {!LIVE && <Btn disabled={busy} onClick={() => { setF(DEMO); enter(DEMO); }}>Use demo account</Btn>}
      </form>
    </main>
  );
}
