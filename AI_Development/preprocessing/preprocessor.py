
import re


def clean_email(text):
    """
    Clean email text for AI classification.
    """

    if not text:
        return ""

    # Convert to lowercase
    text = text.lower()

    # Remove HTML tags
    text = re.sub(r"<[^>]+>", " ", text)

    # Remove URLs
    text = re.sub(r"http\S+|www\S+", " ", text)

    # Remove email addresses
    text = re.sub(r"\S+@\S+", " ", text)

    # Remove unnecessary punctuation
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # Remove extra whitespace
    text = re.sub(r"\s+", " ", text)

    return text.strip()


if __name__ == "__main__":

    sample = """
    Meeting Scheduled!
    Let's meet on Monday, December 21, 2026 at 3 PM.
    Contact: ahmed@example.com
    """

    cleaned = clean_email(sample)

    print("Original Email:")
    print(sample)

    print("\nCleaned Email:")
    print(cleaned)
