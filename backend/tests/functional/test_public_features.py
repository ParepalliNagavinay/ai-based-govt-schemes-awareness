import sqlite3
from contextlib import closing
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.app import main
from backend.app.database.seed_schemes import initialize


@pytest.fixture
def client(tmp_path, monkeypatch):
    # All reads and writes in this suite use a temporary SQLite database.
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setenv("CONTACT_DELIVERY_PROVIDER", "resend")
    database = tmp_path / "schemesaathi.sqlite3"
    initialize(database)
    monkeypatch.setattr(main, "DB", database)
    main.app.dependency_overrides[main.require_user] = lambda: None
    try:
        yield TestClient(main.app), database
    finally:
        main.app.dependency_overrides.pop(main.require_user, None)


def test_stats_and_categories(client):
    api, _ = client
    assert api.get("/api/stats").json()["total"] == 40
    categories = api.get("/api/schemes/categories")
    assert categories.status_code == 200
    assert "Education" in categories.json()


def test_listing_search_filter_and_detail(client):
    api, _ = client
    listing = api.get("/api/schemes", params={"state": "Telangana", "limit": 5, "page": 2})
    assert listing.status_code == 200
    assert len(listing.json()["items"]) == 5
    assert listing.json()["total"] == 20
    assert all(s["state"] == "Telangana" for s in listing.json()["items"])
    result = api.get("/api/schemes/search", params={"q": "Gruha Jyothi"}).json()
    assert result["total"] == 1
    assert api.get(f"/api/schemes/{result['items'][0]['id']}").status_code == 200
    assert api.get("/api/schemes", params={"q": "no-such-scheme"}).json()["total"] == 0
    assert api.get("/api/schemes/99999").status_code == 404
    assert api.get("/api/schemes", params={"page": 0}).status_code == 422


def test_eligibility_and_recommendations(client):
    api, _ = client
    response = api.post("/api/eligibility/check", json={"scheme_id": 1, "answers": {"age": 65}})
    assert response.status_code == 200
    assert response.json()["summary"] == "More Information Required"
    assert api.post("/api/eligibility/check", json={}).status_code == 422
    results = api.post("/api/recommendations", json={"state": "Telangana"})
    assert results.status_code == 200
    assert all(item["scheme"]["state"] == "Telangana" for item in results.json())


def test_contact_storage_and_delivery_failure(client):
    api, database = client
    payload = {"name": "Test Visitor", "email": "visitor@example.org", "message": "A test message."}
    with patch("backend.app.main.send_contact_email") as send:
        assert api.post("/api/contact", json=payload).status_code == 200
        send.assert_called_once()
    from backend.app.contact_mail import MailDeliveryError
    with patch("backend.app.main.send_contact_email", side_effect=MailDeliveryError("Delivery failed.")):
        assert api.post("/api/contact", json=payload).status_code == 502
    with closing(sqlite3.connect(database)) as db:
        assert db.execute("SELECT COUNT(*) FROM contact_messages").fetchone()[0] == 2
