"""Server-side SMTP delivery for contact submissions."""
import os
import re
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path

from dotenv import dotenv_values

CONTACT_EMAIL = "parepallinagavinay1234@gmail.com"
SUBJECTS = ("General enquiry", "Scheme information", "Eligibility assistance", "Technical issue", "Other")
EMAIL_PATTERN = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
MAIL_KEYS = ("CONTACT_SMTP_HOST", "CONTACT_SMTP_PORT", "CONTACT_SMTP_USERNAME",
             "CONTACT_SMTP_PASSWORD", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL", "CONTACT_SMTP_TLS")


class MailConfigurationError(Exception):
    pass


class MailDeliveryError(Exception):
    pass


def mail_config():
    path = Path(__file__).resolve().parents[2] / ".env"
    local = dotenv_values(path, interpolate=False) if path.is_file() else {}
    return {key: os.environ.get(key, local.get(key) or "") for key in MAIL_KEYS}


def send_contact_email(body):
    config = {key: "" for key in MAIL_KEYS}
    config.update(mail_config())
    host = config["CONTACT_SMTP_HOST"].strip()
    sender = config["CONTACT_FROM_EMAIL"].strip()
    recipient = config["CONTACT_TO_EMAIL"].strip() or CONTACT_EMAIL
    username = config["CONTACT_SMTP_USERNAME"].strip()
    password = config["CONTACT_SMTP_PASSWORD"]
    mode = config["CONTACT_SMTP_TLS"].strip().lower() or "starttls"
    try:
        port = int(config["CONTACT_SMTP_PORT"] or (465 if mode == "ssl" else 587))
    except ValueError as exc:
        raise MailConfigurationError() from exc
    if (not host or not username or not password or mode not in ("starttls", "ssl")
            or not EMAIL_PATTERN.fullmatch(sender) or not EMAIL_PATTERN.fullmatch(recipient)
            or not 1 <= port <= 65535):
        raise MailConfigurationError()
    if host.lower() == "smtp.gmail.com":
        password = "".join(password.split())
        if len(password) != 16:
            raise MailConfigurationError("Gmail requires a 16-character Google App Password. Check CONTACT_SMTP_PASSWORD on the server.")
    message = EmailMessage()
    message["From"] = sender
    message["To"] = recipient
    message["Reply-To"] = body.email
    message["Subject"] = "SchemeSaathi contact: " + body.subject
    message.set_content(f"Name: {body.name}\nEmail: {body.email}\nPhone: {body.phone or 'Not provided'}\n"
                        f"Subject: {body.subject}\n\n{body.message}")
    context = ssl.create_default_context()
    try:
        if mode == "ssl":
            connection = smtplib.SMTP_SSL(host, port, timeout=15, context=context)
        else:
            connection = smtplib.SMTP(host, port, timeout=15)
        with connection as smtp:
            if mode == "starttls":
                smtp.starttls(context=context)
            smtp.login(username, password)
            smtp.send_message(message)
    except smtplib.SMTPAuthenticationError as exc:
        raise MailDeliveryError("Email authentication failed. Check the server's SMTP username and app password.") from exc
    except (OSError, smtplib.SMTPConnectError, smtplib.SMTPServerDisconnected) as exc:
        raise MailDeliveryError("The email server could not be reached. Check the server's internet connection and SMTP settings.") from exc
    except smtplib.SMTPException as exc:
        raise MailDeliveryError("The email server rejected delivery. Check the server's SMTP settings.") from exc
