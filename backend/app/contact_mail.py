"""Server-side contact delivery through the Resend HTTPS API."""
import hashlib
import json
import logging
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
logger = logging.getLogger(__name__)
MAX_ERROR_BYTES = 8192
PROVIDER_ERROR_NAMES = frozenset({
    "validation_error", "invalid_api_key", "restricted_api_key", "missing_api_key",
    "rate_limit_exceeded", "invalid_idempotency_key", "invalid_request",
    "application_error", "internal_server_error", "not_found",
    "daily_quota_exceeded", "monthly_quota_exceeded",
})


class MailConfigurationError(Exception):
    pass


class MailDeliveryError(Exception):
    pass


def mail_config():
    path = Path(__file__).resolve().parents[2] / ".env"
    local = dotenv_values(path, interpolate=False) if path.is_file() else {}
    return {key: os.environ.get(key, local.get(key) or "") for key in MAIL_KEYS}


def log_resend_error(error):
    # Provider bodies may echo submitted data or credentials. Log only known
    # error names and fixed diagnostic categories, never arbitrary body text.
    status = error.code
    category = "unrecognized response"
    name = "unknown"
    try:
        raw = error.read(MAX_ERROR_BYTES + 1)
        if len(raw) > MAX_ERROR_BYTES:
            category = "response too large"
        else:
            try:
                data = json.loads(raw)
            except (ValueError, UnicodeError):
                data = None
            if isinstance(data, dict):
                candidate = data.get("name")
                if isinstance(candidate, str) and candidate in PROVIDER_ERROR_NAMES:
                    name = candidate
                message = data.get("message")
                if isinstance(message, str):
                    lower = message.lower()
                    if "domain" in lower and ("not verified" in lower or "verify" in lower):
                        category = "sender domain not verified"
                    elif "api key" in lower:
                        category = "API key rejected"
                    elif "from" in lower and ("invalid" in lower or "required" in lower):
                        category = "invalid sender"
                    elif "rate limit" in lower or "quota" in lower:
                        category = "rate limit or quota"
                    elif "idempotency" in lower:
                        category = "idempotency conflict or invalid key"
                    elif name == "validation_error":
                        category = "request validation failed"
                    else:
                        category = "provider reported an error"
            elif data is None:
                category = "empty or malformed JSON"
    except (OSError, ValueError):
        category = "unable to read response"
    finally:
        error.close()
    logger.warning("Resend request failed: HTTP %s, name=%s, detail=%s", status, name, category)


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
        log_resend_error(exc)
        raise MailDeliveryError("The email provider rejected the request. Please try again later.") from None
    except (urllib.error.URLError, OSError, ValueError) as exc:
        raise MailDeliveryError("Your message was saved, but email delivery could not be confirmed. Please try again later.") from exc
