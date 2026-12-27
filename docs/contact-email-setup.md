# Contact form email delivery

The FastAPI server sends contact messages via SMTP. The form also saves each
submission in the existing contact_messages table. Messages include the
visitor's email as Reply-To.

## Gmail setup

1. On the Google account used to send mail, enable 2-Step Verification and
   create an App Password in Google Account security settings. Availability
   depends on the account's security and organization policies.
2. Create a **root** `.env` file beside `requirements.txt` if it does not
   already exist. Add these values, replacing the placeholders privately.

```dotenv
CONTACT_SMTP_HOST=smtp.gmail.com
CONTACT_SMTP_PORT=587
CONTACT_SMTP_TLS=starttls
CONTACT_SMTP_USERNAME=your-sending-account@gmail.com
CONTACT_SMTP_PASSWORD=your-google-app-password
CONTACT_FROM_EMAIL=your-sending-account@gmail.com
CONTACT_TO_EMAIL=parepallinagavinay1234@gmail.com
```

Use the same Gmail address for username and From. Never use your normal
Google password, put the App Password in frontend files, or commit `.env`.
The existing .gitignore excludes it. Server environment variables override
the root file. For deployment, set these variables in the backend host's
secret settings. A different SMTP provider can also be used.

3. Restart the FastAPI server after configuration. Submit a test message from
   the Contact Us page and check the recipient's inbox and spam folder.

If delivery fails, the submission remains in the database and the UI reports
the failure. Retrying creates another stored submission. SMTP acceptance
does not guarantee inbox delivery.
