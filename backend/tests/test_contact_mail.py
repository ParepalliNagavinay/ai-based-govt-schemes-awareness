import unittest
import smtplib
from unittest.mock import patch

from backend.app.contact_mail import MailConfigurationError, MailDeliveryError, send_contact_email
from backend.app.main import Contact


class ContactMailTests(unittest.TestCase):
    def setUp(self):
        self.body = Contact(name="Test User", email="visitor@example.org", phone="123",
                            subject="Scheme information", message="Please explain the scheme.")
        self.config = {
            "CONTACT_SMTP_HOST": "smtp.example.org", "CONTACT_SMTP_PORT": "587",
            "CONTACT_SMTP_USERNAME": "sender@example.org", "CONTACT_SMTP_PASSWORD": "test-password",
            "CONTACT_FROM_EMAIL": "sender@example.org", "CONTACT_TO_EMAIL": "owner@example.org",
            "CONTACT_SMTP_TLS": "starttls",
        }

    @patch("backend.app.contact_mail.smtplib.SMTP")
    def test_sends_with_tls_and_reply_to(self, smtp):
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            send_contact_email(self.body)
        connection = smtp.return_value.__enter__.return_value
        connection.starttls.assert_called_once()
        connection.login.assert_called_once_with("sender@example.org", "test-password")
        message = connection.send_message.call_args.args[0]
        self.assertEqual(message["To"], "owner@example.org")
        self.assertEqual(message["Reply-To"], "visitor@example.org")
        self.assertIn("Please explain the scheme.", message.get_content())

    def test_missing_configuration_fails_closed(self):
        with patch("backend.app.contact_mail.mail_config", return_value={}):
            with self.assertRaises(MailConfigurationError):
                send_contact_email(self.body)

    @patch("backend.app.contact_mail.smtplib.SMTP")
    def test_gmail_app_password_spaces_and_auth_failure(self, smtp):
        self.config.update(CONTACT_SMTP_HOST="smtp.gmail.com", CONTACT_SMTP_PASSWORD="abcd efgh ijkl mnop")
        connection = smtp.return_value.__enter__.return_value
        connection.login.side_effect = smtplib.SMTPAuthenticationError(535, b"Rejected")
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            with self.assertRaisesRegex(MailDeliveryError, "authentication failed"):
                send_contact_email(self.body)
        connection.login.assert_called_once_with("sender@example.org", "abcdefghijklmnop")

    def test_incomplete_gmail_app_password(self):
        self.config.update(CONTACT_SMTP_HOST="smtp.gmail.com", CONTACT_SMTP_PASSWORD="short")
        with patch("backend.app.contact_mail.mail_config", return_value=self.config):
            with self.assertRaisesRegex(MailConfigurationError, "16-character"):
                send_contact_email(self.body)
