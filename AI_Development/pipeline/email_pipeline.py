
import sys
import json
from pathlib import Path
from datetime import datetime

# Add AI_Development root to Python path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from preprocessing.preprocessor import clean_email
from models.classifier import train_classifier, classify_email
from extraction.date_extractor import extract_dates
from extraction.task_extractor import extract_tasks
from reminders.reminder_scheduler import schedule_reminders


def identify_date_type(date_info, email_text):
    original_text = date_info["original_text"].lower()

    # Find the sentence containing the extracted date
    sentences = email_text.replace("\n", " ").split(".")

    context = original_text

    for sentence in sentences:
        if original_text in sentence.lower():
            context = sentence.lower()
            break

    meeting_keywords = [
        "meeting", "meet", "call", "appointment",
        "session", "conference", "let's meet"
    ]

    deadline_keywords = [
        "deadline", "due", "submit", "complete",
        "by", "before", "until", "finish"
    ]

    # Check meeting context first
    if any(keyword in context for keyword in meeting_keywords):
        return "Meeting"

    # Check deadline context
    if any(keyword in context for keyword in deadline_keywords):
        return "Deadline"

    return "General"


def process_email(email, model):
    subject = email.get("subject", "")
    body = email.get("body", "")
    received_time = email.get("received_time")

    email_text = subject + " " + body

    cleaned_text = clean_email(email_text)

    category = classify_email(model, subject, cleaned_text)

    # Extract dates
    dates = extract_dates(email_text, received_time)

    # Extract tasks
    tasks = extract_tasks(email_text)

    structured_dates = []

    for date_info in dates:
        date_type = identify_date_type(date_info, email_text)

        structured_dates.append({
            "original_text": date_info["original_text"],
            "date": date_info["date"],
            "time": date_info["time"],
            "datetime": date_info["datetime"],
            "time_explicit": date_info["time_explicit"],
            "date_type": date_type,
            "reminder_eligible": date_info["time_explicit"]
        })

    # Generate reminder schedules
    reminders = schedule_reminders(
        dates=structured_dates,
        now=datetime.now()
    )

    # Build final pipeline output
    result = {
        "email": {
            "subject": subject,
            "received_time": received_time
        },
        "ai_analysis": {
            "category": category,
            "dates": structured_dates,
            "tasks": tasks
        },
        "reminders": reminders
    }

    return result


if __name__ == "__main__":

    model = train_classifier()

    sample_email = {
        "subject": "Project Meeting and Assignment Deadline",
        "body": """
        Let's meet on Monday, December 21, 2026 at 3 PM.

        Please submit the assignment by December 23, 2026 at 11:59 PM.

        The final project deadline is December 25, 2026.

        We must prepare the presentation.
        """,
        "received_time": "2026-12-18 10:00:00"
    }

    result = process_email(sample_email, model)

    print("\nStructured AI Pipeline Output:")
    print("-" * 40)

    print(json.dumps(result, indent=4))