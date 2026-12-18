
import re


def extract_tasks(text):
    if not text:
        return []

    sentences = re.split(r'(?<=[.!?])\s+', text)

    action_keywords = [
        "please", "need to", "must", "should",
        "prepare", "complete", "submit", "send",
        "review", "create", "finish", "update",
        "schedule", "organize", "confirm"
    ]

    tasks = []

    for sentence in sentences:
        sentence = sentence.strip()

        if any(
            re.search(r"\b" + re.escape(keyword) + r"\b", sentence.lower())
            for keyword in action_keywords
        ):
            tasks.append({
                "task_text": sentence,
                "status": "Pending"
            })

    return tasks


if __name__ == "__main__":
    email_text = """
    Please complete the model evaluation.
    Send me the report by Friday.
    The meeting is scheduled for Monday.
    We must prepare the presentation.
    """

    results = extract_tasks(email_text)

    print("Extracted Tasks:")
    for task in results:
        print(task)