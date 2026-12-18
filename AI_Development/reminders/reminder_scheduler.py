
from datetime import datetime, timedelta
import hashlib


# Reminder timing rules
REMINDER_OFFSETS = {
    "Meeting": timedelta(minutes=30),
    "Deadline": timedelta(hours=24)
}


def generate_reminder_id(date_item):
    """
    Generate a stable ID to identify duplicate reminders.
    """

    event_type = date_item.get("date_type", "")
    event_datetime = date_item.get("datetime", "")

    unique_key = f"{event_type}|{event_datetime}"

    return hashlib.sha256(
        unique_key.encode()
    ).hexdigest()


def schedule_reminders(dates, now=None, existing_reminder_ids=None):
    """
    Calculate reminder times for extracted dates.

    Returns:
        List of reminders ready for scheduling.
    """

    if now is None:
        now = datetime.now()

    if existing_reminder_ids is None:
        existing_reminder_ids = set()

    scheduled_reminders = []

    for item in dates:

        # Skip dates without explicit time
        if not item.get("time_explicit", False):
            continue

        # Skip dates not eligible for reminders
        if not item.get("reminder_eligible", False):
            continue

        # Identify event type
        event_type = item.get("date_type")

        if event_type not in REMINDER_OFFSETS:
            continue

        # Parse event datetime
        event_datetime = datetime.fromisoformat(
            item["datetime"]
        )

        # Skip past or ongoing events
        if event_datetime <= now:
            continue

        # Calculate reminder time
        reminder_offset = REMINDER_OFFSETS[event_type]

        reminder_time = event_datetime - reminder_offset

        # Skip reminders that would trigger in the past
        if reminder_time <= now:
            continue

        # Generate unique reminder ID
        reminder_id = generate_reminder_id(item)

        # Prevent duplicate reminders
        if reminder_id in existing_reminder_ids:
            continue

        # Create reminder record
        reminder = {
            "reminder_id": reminder_id,
            "event_type": event_type,
            "event_text": item.get("original_text"),
            "event_datetime": event_datetime.isoformat(),
            "reminder_datetime": reminder_time.isoformat(),
            "status": "Pending"
        }

        scheduled_reminders.append(reminder)

        # Prevent duplicates within the current batch
        existing_reminder_ids.add(reminder_id)

    return scheduled_reminders