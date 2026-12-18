
from datetime import datetime
from reminders.reminder_scheduler import schedule_reminders


now = datetime(2026, 12, 18, 10, 0)

dates = [
    # 1. Meeting in the past
    {
        "original_text": "Meeting yesterday",
        "datetime": "2026-12-17T15:00:00",
        "time_explicit": True,
        "date_type": "Meeting",
        "reminder_eligible": True
    },

    # 2. Meeting in 10 minutes
    {
        "original_text": "Meeting at 10:10 AM",
        "datetime": "2026-12-18T10:10:00",
        "time_explicit": True,
        "date_type": "Meeting",
        "reminder_eligible": True
    },

    # 3. Duplicate meeting
    {
        "original_text": "Meeting December 21",
        "datetime": "2026-12-21T15:00:00",
        "time_explicit": True,
        "date_type": "Meeting",
        "reminder_eligible": True
    },
    {
        "original_text": "Meeting December 21",
        "datetime": "2026-12-21T15:00:00",
        "time_explicit": True,
        "date_type": "Meeting",
        "reminder_eligible": True
    },

    # 4. Date without explicit time
    {
        "original_text": "Deadline December 25",
        "datetime": "2026-12-25T00:00:00",
        "time_explicit": False,
        "date_type": "Deadline",
        "reminder_eligible": False
    }
]


reminders = schedule_reminders(dates, now)

print("\nEdge Case Test Results")
print("-" * 40)

for reminder in reminders:
    print(reminder)

print("\nTotal reminders generated:", len(reminders))