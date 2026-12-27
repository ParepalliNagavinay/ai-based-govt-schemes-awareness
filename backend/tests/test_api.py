import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

import httpx
from backend.app import main
from backend.app.database.seed_schemes import initialize

class ApiTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        main.app.dependency_overrides[main.require_user] = lambda: None
        self.temp = tempfile.TemporaryDirectory()
        self.db = Path(self.temp.name) / "test.sqlite3"
        self.previous_db = main.DB
        main.DB = self.db
        initialize(self.db)
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=main.app), base_url="http://test")

    async def asyncTearDown(self):
        main.app.dependency_overrides.pop(main.require_user, None)
        await self.client.aclose()
        main.DB = self.previous_db
        self.temp.cleanup()

    async def test_seed_and_stats(self):
        self.assertEqual(initialize(self.db), {"inserted": 0, "existing": 40})
        stats = (await self.client.get("/api/stats")).json()
        self.assertEqual(stats["total"], 40)
        self.assertEqual(stats["states"], {"Andhra Pradesh": 20, "Telangana": 20})
        with closing(sqlite3.connect(self.db)) as db, db:
            db.execute("UPDATE schemes SET name='Updated name' WHERE id=1")
        initialize(self.db)
        self.assertEqual((await self.client.get("/api/schemes/1")).json()["name"], "Updated name")

    async def test_directory(self):
        response = await self.client.get("/api/schemes", params={"state": "Telangana", "limit": 5, "page": 2})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["total"], 20)
        self.assertEqual(len(response.json()["items"]), 5)
        self.assertTrue(all(s["state"] == "Telangana" for s in response.json()["items"]))
        found = (await self.client.get("/api/schemes/search", params={"q": "Gruha Jyothi"})).json()
        self.assertEqual(found["total"], 1)
        self.assertEqual((await self.client.get("/api/schemes/9999")).status_code, 404)

    async def test_incomplete_eligibility(self):
        result = (await self.client.post("/api/eligibility/check", json={"scheme_id": 1, "answers": {"age": 65}})).json()
        self.assertEqual(result["summary"], "More Information Required")
        self.assertEqual(result["conditions"], [])
        self.assertEqual(main.evaluate({"field": "age", "operator": "gte", "value": 60}, {"age": 65}), "Needs Verification")
        self.assertEqual(main.evaluate({"field": "age", "operator": "gte", "value": 60, "source": "test"}, {"age": 65}), "Matched")
        rules = [{"field": "age", "operator": "gte", "value": 60, "source": "test", "group": "a"},
                 {"field": "age", "operator": "lte", "value": 20, "source": "test", "group": "b"}]
        self.assertEqual(main.evaluate_conditions(rules, {"age": "65"}, True)[1], "Matched")
        self.assertEqual(main.evaluate_conditions(rules, {}, True)[1], "More Information Required")

    async def test_contact(self):
        with patch("backend.app.main.send_contact_email") as send:
            response = await self.client.post("/api/contact", json={"name": "Test", "email": "test@example.org", "subject": "Scheme information", "phone": "+91 9876543210", "message": "A test message."})
        send.assert_called_once()
        self.assertEqual(response.status_code, 200)
        with closing(sqlite3.connect(self.db)) as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM contact_messages").fetchone()[0], 1)
            self.assertIn("Scheme information", db.execute("SELECT message FROM contact_messages").fetchone()[0])

    async def test_contact_delivery_unavailable(self):
        from backend.app.contact_mail import MailConfigurationError
        with patch("backend.app.main.send_contact_email", side_effect=MailConfigurationError):
            response = await self.client.post("/api/contact", json={"name": "Test", "email": "test@example.org", "message": "A test message."})
        self.assertEqual(response.status_code, 503)

    async def test_contact_emailjs_saves_without_resend(self):
        with patch.dict("os.environ", {"CONTACT_DELIVERY_PROVIDER": "emailjs"}):
            with patch("backend.app.main.send_contact_email") as send:
                response = await self.client.post("/api/contact", json={
                    "name": "Test", "email": "test@example.org", "message": "A test message."})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["delivery_provider"], "emailjs")
        send.assert_not_called()
        with closing(sqlite3.connect(self.db)) as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM contact_messages").fetchone()[0], 1)

    async def test_contact_rejects_invalid_email_and_subject(self):
        response = await self.client.post("/api/contact", json={"name": "Test", "email": "bad\\nBcc: test@example.org", "subject": "Invalid", "message": "A test message."})
        self.assertEqual(response.status_code, 422)

if __name__ == "__main__":
    unittest.main()
