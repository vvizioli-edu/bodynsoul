"""Email sending via Gmail SMTP.

For the alpha this uses a Gmail account with an App Password. If credentials are
not configured yet, `send_email` is a no-op that reports the email as not sent,
so the composed subject/body are still stored in the database.
"""

import os
import smtplib
import ssl
from email.message import EmailMessage

GMAIL_USER = os.environ.get("GMAIL_USER")
GMAIL_APP_PASSWORD = os.environ.get("GMAIL_APP_PASSWORD")
FROM_NAME = "Body and Soul Lab"


def is_configured() -> bool:
    return bool(os.environ.get("GMAIL_USER") and os.environ.get("GMAIL_APP_PASSWORD"))


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Send a plain-text email. Returns True if sent, False if not configured.

    Raises on SMTP errors so the caller can record a failed email status.
    """
    user = os.environ.get("GMAIL_USER")
    password = os.environ.get("GMAIL_APP_PASSWORD")
    if not user or not password:
        return False

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{FROM_NAME} <{user}>"
    msg["To"] = to_email
    msg.set_content(body)

    context = ssl.create_default_context()
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls(context=context)
        server.login(user, password)
        server.send_message(msg)
    return True
