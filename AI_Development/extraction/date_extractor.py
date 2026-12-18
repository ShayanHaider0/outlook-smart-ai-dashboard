
import re
from datetime import datetime
from dateparser.search import search_dates


def extract_dates(text, received_time=None):

    if not text:
        return []

    if received_time:
        reference_time = datetime.strptime(
            received_time, "%Y-%m-%d %H:%M:%S"
        )
    else:
        reference_time = datetime.now()

    settings = {
        "RELATIVE_BASE": reference_time,
        "PREFER_DATES_FROM": "future"
    }

    results = search_dates(text, settings=settings)

    extracted_data = []

    if results:
        for phrase, parsed_date in results:

            # Ignore incomplete date expressions
            meaningful_date = re.search(
                r"\d{1,2}|today|tomorrow|yesterday|"
                r"monday|tuesday|wednesday|thursday|"
                r"friday|saturday|sunday|next week|"
                r"next month|next year",
                phrase.lower()
            )

            if not meaningful_date:
                continue

            # Check whether an explicit time was mentioned
            explicit_time = re.search(
                r"\b\d{1,2}(:\d{2})?\s*(am|pm)\b|"
                r"\b\d{1,2}:\d{2}\b",
                phrase.lower()
            )

            extracted_data.append({
                "original_text": phrase,
                "date": parsed_date.strftime("%Y-%m-%d"),
                "time": (
                    parsed_date.strftime("%H:%M")
                    if explicit_time else None
                ),
                "datetime": parsed_date.isoformat(),
                "time_explicit": bool(explicit_time)
            })

    return extracted_data


if __name__ == "__main__":

    email_text = """
    Let's meet on Monday, December 21, 2026 at 3 PM.
    Please submit the assignment by December 23, 2026 at 11:59 PM.
    The final project deadline is December 25, 2026.
    """

    received_time = "2026-12-18 10:00:00"

    results = extract_dates(email_text, received_time)

    print("Extracted Dates and Times:")

    for item in results:
        print(item)