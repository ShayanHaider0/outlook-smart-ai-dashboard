import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, onSignedOut } from "./api";
import { Btn } from "./ui";
import Login from "./pages/Login";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

/** Shows the sign-in page until the backend says who the user is. */
export function AuthGate({ children }) {
  const [user, setUser] = useState(undefined); // undefined: checking, null: signed out
  const [error, setError] = useState("");
  const check = useCallback(async () => {
    setError("");
    try { setUser(await api.session()); } catch (e) { if (e.status === 401) setUser(null); else setError(e.message); }
  }, []);
  useEffect(() => { onSignedOut(() => setUser(null)); check(); }, [check]);
  const signOut = async () => { await api.logout(); setUser(null); };

  if (error) return <div className="boot" role="alert"><img src="./favicon.svg" alt="" width="48" height="48" />{error}<Btn onClick={check}>Try again</Btn></div>;
  if (user === undefined) return <div className="boot"><img src="./favicon.svg" alt="" width="48" height="48" />ORBIT</div>;
  if (!user) return <Login onDone={setUser} />;
  return <Ctx.Provider value={{ user, signOut, canEdit: user.role !== "viewer" }}>{children}</Ctx.Provider>;
}
