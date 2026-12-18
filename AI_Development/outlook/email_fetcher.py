
import win32com.client


def fetch_emails(limit=10):
    """
    Fetch the latest emails from the Outlook Inbox.
    """

    outlook = win32com.client.Dispatch("Outlook.Application")
    namespace = outlook.GetNamespace("MAPI")

    inbox = namespace.GetDefaultFolder(6)  # 6 = Inbox
    emails = inbox.Items

    emails.Sort("[ReceivedTime]", True)

    email_data = []

    for mail in emails:
        # Skip non-email Outlook items
        if mail.Class != 43:
            continue

        email = {
            "email_id": mail.EntryID,
            "subject": mail.Subject or "",
            "sender_name": mail.SenderName or "",
            "sender_email": mail.SenderEmailAddress or "",
            "body": mail.Body or "",
            "received_time": str(mail.ReceivedTime),
            "folder": "Inbox"
        }

        email_data.append(email)

        if len(email_data) >= limit:
            break

    return email_data


if __name__ == "__main__":

    emails = fetch_emails(limit=10)

    print(f"Total emails fetched: {len(emails)}")

    for email in emails:
        print("\n" + "=" * 50)
        print("Subject:", email["subject"])
        print("Sender:", email["sender_name"])
        print("Received:", email["received_time"])
        print("Body:", email["body"][:300])
