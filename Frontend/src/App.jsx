import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthGate } from "./auth";
import { StoreProvider } from "./store";
import Shell from "./Shell";
import Dashboard from "./pages/Dashboard";
import Emails from "./pages/Emails";
import Events from "./pages/Events";
import Tasks from "./pages/Tasks";
import Overdue from "./pages/Overdue";
import Reminders from "./pages/Reminders";

// #/ addresses work from any server, a desktop window or GitHub Pages without extra setup.
export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthGate><StoreProvider>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Dashboard />} />
            <Route path="emails" element={<Emails />} />
            <Route path="meetings" element={<Events key="Meeting" type="Meeting" />} />
            <Route path="deadlines" element={<Events key="Deadline" type="Deadline" />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="overdue" element={<Overdue />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </StoreProvider></AuthGate>
    </HashRouter>
  );
}
