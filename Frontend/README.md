# ORBIT Frontend

React dashboard for emails, meetings, deadlines, tasks and reminders. Works on computer and phone.

```bash
cd Frontend
npm install
npm run dev        # sample data, no backend needed
npm run dev:live   # real backend at http://127.0.0.1:8000
```

Open http://localhost:5173. With sample data, press Admin, Manager or Viewer to fill in a demo account, then Sign in. For a backend on another address, set `BACKEND_URL` before `npm run dev:live`.

| Command | Result |
|---|---|
| `npm run build` | `dist/` with sample data |
| `npm run build:live` | `dist/` for the real backend (serve it from the same address as `/api`) |

The backend fields and addresses are in [API_CONTRACT.md](API_CONTRACT.md).

| File | Purpose |
|---|---|
| `src/api.js` | The only file that calls the backend |
| `src/mock.js` | Sample data, same fields as the backend |
| `src/store.jsx` | Loads the data once and shares it with every screen |
| `src/auth.jsx` | Sign-in and sign-out |
| `src/forms.jsx` | Add and edit windows |
| `src/pages/` | Screens |
