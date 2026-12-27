"""Server-side contact delivery through the Resend HTTPS API."""
import hashlib
import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import dotenv_values

SUBJECTS = ("General enquiry", "Scheme information", "Eligibility assistance", "Technical issue", "Other")
EMAIL_PATTERN = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
MAIL_KEYS = ("RESEND_API_KEY", "RESEND_FROM_EMAIL", "CONTACT_TO_EMAIL")
RESEND_URL = "https://api.resend.com/emails"


class MailConfigurationError(Exception):
    pass


class MailDeliveryError(Exception):
    pass


def mail_config():
    path = Path(__file__).resolve().parents[2] / ".env"
    local = dotenv_values(path, interpolate=False) if path.is_file() else {}
    return {key: os.environ.get(key, local.get(key) or "") for key in MAIL_KEYS}


def send_contact_email(body, user_id=None):
    config = mail_config()
    api_key = config.get("RESEND_API_KEY", "").strip()
    sender = config.get("RESEND_FROM_EMAIL", "").strip()
    recipient = config.get("CONTACT_TO_EMAIL", "").strip()
    if not api_key or not EMAIL_PATTERN.fullmatch(sender) or not EMAIL_PATTERN.fullmatch(recipient):
        raise MailConfigurationError()

    payload = {
        "from": sender,
        "to": [recipient],
        "reply_to": body.email,
        "subject": "SchemeSaathi contact: " + body.subject,
        "text": (f"Name: {body.name}\nEmail: {body.email}\nPhone: {body.phone or 'Not provided'}\n"
                 f"Subject: {body.subject}\n\n{body.message}"),
    }
    data = json.dumps(payload, sort_keys=True, ensure_ascii=False).encode("utf-8")
    # Identical submissions from the same user reuse the key within Resend's
    # 24-hour idempotency window, including retries after a timeout.
    identity = json.dumps(user_id, ensure_ascii=False).encode("utf-8")
    key = hashlib.sha256(identity + b"\0" + data).hexdigest()
    request = urllib.request.Request(
        RESEND_URL, data=data, method="POST",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json",
                 "Idempotency-Key": "contact/" + key},
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            if not 200 <= response.status < 300:
                raise MailDeliveryError("The email provider rejected the request.")
            result = json.load(response)
        if not isinstance(result, dict) or not isinstance(result.get("id"), str) or not result["id"].strip():
            raise MailDeliveryError("The email provider did not confirm acceptance.")
    except urllib.error.HTTPError as exc:
        exc.close()
        raise MailDeliveryError("The email provider rejected the request. Please try again later.") from None
    except (urllib.error.URLError, OSError, ValueError) as exc:
        raise MailDeliveryError("Your message was saved, but email delivery could not be confirmed. Please try again later.") from exc
