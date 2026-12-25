# API contract: frontend and backend

Field names follow the output of `AI_Development/pipeline/email_pipeline.py`.

**Rules**
- Address starts with `/api`. Everything is JSON.
- Date-time is local, without a zone: `2026-12-21T15:00:00`. Only `received_time` may have a space instead of `T`, as in the AI output. Date: `2026-12-21`. Time: `15:00` (24-hour).
- Every `GET` returns a plain list `[...]`. An empty list is `[]`.
- `POST` and `PATCH` return the saved item. `PATCH` may send one field or several: change those and keep the rest.
- `DELETE` returns status 204 with no body.
- Errors: status 4xx/5xx with `{"detail": "Short message"}`. The message is shown to the user.
- IDs are text and unique. The same item always keeps the same ID.

## 1. Input fields (what the user fills in)

### Sign-in form → `POST /api/auth/login`

| Field | Type | Required |
|---|---|---|
| `username` | text, max 100 | Yes |
| `password` | text, max 200 | Yes |

### Meeting and deadline form → `POST /api/events`, `PATCH /api/events/{event_id}`

| Field | Type | Required | Screen |
|---|---|---|---|
| `date_type` | `"Meeting"` or `"Deadline"` | Yes | Set by the screen |
| `title` | text, max 200 | Yes | Both |
| `date` | `YYYY-MM-DD` | Yes | Both |
| `time` | `HH:MM` or `null` | Meeting: yes. Deadline: no | Both |
| `location` | text, max 200 | No | Meeting only |
| `participants` | list of text | No | Meeting only |
| `notes` | text, max 2000 | No | Both |
| `status` | `"Pending"` or `"Completed"` | Not sent for a new item: save as `"Pending"` | Both |

### Task form → `POST /api/tasks`, `PATCH /api/tasks/{task_id}`

| Field | Type | Required |
|---|---|---|
| `task_text` | text, max 500 | Yes |
| `due_date` | `YYYY-MM-DD` or `null` | No |
| `status` | `"Pending"` or `"Completed"` | Not sent for a new item: save as `"Pending"` |

### Email → `PATCH /api/emails/{email_id}`

| Field | Type |
|---|---|
| `category` | `"Meeting"`, `"Deadline"`, `"Task"`, `"Follow-up"` or `"General"` |

### Reminder → `PATCH /api/reminders/{reminder_id}`

| Field | Type |
|---|---|
| `status` | `"Dismissed"` |

## 2. Addresses

| Method | Address | Use |
|---|---|---|
| POST | `/api/auth/login` | Sign in. Returns the user, or 401 with `{"detail": "Wrong username or password"}` |
| GET | `/api/auth/session` | The signed-in user, or 401 |
| POST | `/api/auth/logout` | Sign out. Returns 204 |
| GET | `/api/emails` | All emails |
| POST | `/api/emails/sync` | Read Outlook and run the AI. Returns `{"new": 3}` (number of new emails) within 2 minutes |
| PATCH | `/api/emails/{email_id}` | Correct the category |
| GET, POST | `/api/events` | Meetings and deadlines |
| PATCH, DELETE | `/api/events/{event_id}` | Edit, done, delete |
| GET, POST | `/api/tasks` | Tasks |
| PATCH, DELETE | `/api/tasks/{task_id}` | Edit, done, delete |
| GET | `/api/reminders` | All reminders |
| PATCH | `/api/reminders/{reminder_id}` | Dismiss |

## 3. What each list returns

**User** (sign-in and session)
```json
{"username": "manager", "full_name": "Project Manager", "role": "manager"}
```
`role`: `admin`, `manager` or `viewer`. A viewer can only look: the screens hide the buttons, and the backend must refuse every change with 403.

**Email**
```json
{"email_id": "SAMPLE001", "subject": "Project Review Meeting", "sender_name": "Ahmed",
 "sender_email": "ahmed@example.com", "body": "Let's meet on ...",
 "received_time": "2026-12-18 10:00:00", "category": "Meeting"}
```

**Event** (one row for each AI date whose `date_type` is Meeting or Deadline)
```json
{"event_id": "12", "email_id": "SAMPLE001", "date_type": "Meeting", "title": "Project Review Meeting",
 "date": "2026-12-21", "time": "15:00", "datetime": "2026-12-21T15:00:00", "time_explicit": true,
 "location": "", "participants": [], "notes": "", "status": "Pending"}
```

**Task**
```json
{"task_id": "7", "email_id": "SAMPLE001", "task_text": "Please prepare the model evaluation results.",
 "due_date": null, "status": "Pending"}
```

**Reminder**
```json
{"reminder_id": "7e05...", "event_id": "12", "event_type": "Meeting", "event_text": "Project Review Meeting",
 "event_datetime": "2026-12-21T15:00:00", "reminder_datetime": "2026-12-21T14:30:00", "status": "Pending"}
```
`status`: `Pending` (waiting), `Sent` (set by the backend when it has reminded the user) or `Dismissed` (set by the user).

## 4. What the backend works out

- Sign-in: keep the session in an `HttpOnly` cookie and store passwords only as a hash. Every other address returns 401 without a session; the screen then shows the sign-in page.
- `event_id`, `task_id`: created by the backend. The AI output does not have them.
- Deadlines do not send `location` and `participants`: save `""` and `[]`.
- AI dates with `date_type` `"General"` are not shown as events. `original_text` and `reminder_eligible` are not used by the screens.
- `due_date` of an AI task: `null`, because the AI does not link a date to a task.
- `title` of an AI event: the email subject. `event_text` of a reminder: the event title.
- `email_id`: the source email, or `null` when the user adds the item by hand.
- `datetime`: `date` + `time`. Without a time use `00:00:00` and `time_explicit: false`.
- Reminders: create again when an event's date or time changes or it is re-opened. Remove when it is done or deleted. Meeting 30 minutes before, deadline 24 hours before, only when `time_explicit` is true and the reminder time is still ahead. A new title only changes `event_text`.
- `reminder_id`: must differ for two events at the same time. The AI code builds it from type and time only, so add `event_id` or create a new ID.
- Reading Outlook again must not add the same email twice (check `email_id`) or undo the user's edits.
