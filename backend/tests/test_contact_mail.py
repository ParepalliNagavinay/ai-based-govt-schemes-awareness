import io
import json
import unittest
import urllib.error
from unittest.mock import patch

from backend.app.contact_mail import MailConfigurationError, MailDeliveryError, send_contact_email
from backend.app.main import Contact


class Response(io.BytesIO):
    status = 200


class ContactMailTests(unittest.TestCase):
    def setUp(self):
        self.body = Contact(name="Test User", email="visitor@example.org", phone="123",
                            subject="Scheme information", message="Please explain the scheme.")
        self.config = {"RESEND_API_KEY": "test-key", "RESEND_FROM_EMAIL": "sender@example.org",
                       "CONTACT_TO_EMAIL": "owner@example.org"}

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_acceptance_and_retry_key(self, request):
        request.side_effect = lambda *args, **kwargs: Response(b'{"id":"test-id"}')
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            send_contact_email(self.body, user_id="user-1")
            send_contact_email(self.body, user_id="user-1")
            send_contact_email(self.body, user_id="user-2")
        first, second, third = [call.args[0] for call in request.call_args_list]
        self.assertEqual(first.full_url, "https://api.resend.com/emails")
        self.assertEqual(first.get_method(), "POST")
        payload = json.loads(first.data)
        self.assertEqual(payload["to"], ["owner@example.org"])
        self.assertEqual(payload["reply_to"], "visitor@example.org")
        self.assertIn(self.body.message, payload["text"])
        self.assertEqual(first.get_header("Idempotency-key"), second.get_header("Idempotency-key"))
        self.assertNotEqual(first.get_header("Idempotency-key"), third.get_header("Idempotency-key"))

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_missing_api_key(self, request):
        with patch("backend.app.contact_mail.mail_config", return_value={**self.config, "RESEND_API_KEY": ""}):
            with self.assertRaises(MailConfigurationError):
                send_contact_email(self.body)
        request.assert_not_called()

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_failed_response(self, request):
        request.side_effect = urllib.error.HTTPError("https://api.resend.com/emails", 422, "Rejected", {}, None)
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            with self.assertRaises(MailDeliveryError):
                send_contact_email(self.body)

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_http_error_diagnostics_are_safe(self, request):
        for status, name, message, detail in [
            (401, "invalid_api_key", "Invalid API key", "API key rejected"),
            (403, "validation_error", "Domain is not verified", "sender domain not verified"),
            (422, "validation_error", "Invalid from address", "invalid sender"),
        ]:
            with self.subTest(status=status):
                body = io.BytesIO(json.dumps({
                    "name": name, "message": message + " test-key Bearer secret-value"
                }).encode())
                request.side_effect = urllib.error.HTTPError(
                    "https://api.resend.com/emails", status, "Rejected", {}, body)
                with patch("backend.app.contact_mail.mail_config", return_value=self.config):
                    with self.assertLogs("backend.app.contact_mail", level="WARNING") as logs:
                        with self.assertRaises(MailDeliveryError) as caught:
                            send_contact_email(self.body)
                output = " ".join(logs.output)
                self.assertIn(str(status), output)
                self.assertIn(name, output)
                self.assertIn(detail, output)
                self.assertNotIn("test-key", output + str(caught.exception))
                self.assertNotIn("secret-value", output + str(caught.exception))
                self.assertTrue(body.closed)

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_unexpected_error_bodies(self, request):
        for raw in (b"not JSON secret-value", b'["secret-value"]', b'{"name":"secret-value"}',
                    b"x" * 9000):
            with self.subTest(raw_length=len(raw)):
                body = io.BytesIO(raw)
                request.side_effect = urllib.error.HTTPError(
                    "https://api.resend.com/emails", 500, "Rejected", {}, body)
                with patch("backend.app.contact_mail.mail_config", return_value=self.config):
                    with self.assertLogs("backend.app.contact_mail", level="WARNING") as logs:
                        with self.assertRaises(MailDeliveryError):
                            send_contact_email(self.body)
                self.assertIn("HTTP 500", " ".join(logs.output))
                self.assertNotIn("secret-value", " ".join(logs.output))
                self.assertTrue(body.closed)

    @patch("backend.app.contact_mail.urllib.request.urlopen")
    def test_missing_acceptance_id(self, request):
        request.return_value = Response(b'{"error":"unexpected"}')
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            with self.assertRaises(MailDeliveryError):
                send_contact_email(self.body)
