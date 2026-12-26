"""Apply reviewed scheme updates from a local JSON file."""
import argparse
import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from .seed_schemes import DB, initialize

STATUSES = {"Active / Current", "Legacy / Historical", "Announced", "Proposed / Commitment", "Needs Verification", "Retired"}
FIELDS = {"government_type", "description", "short_description", "beneficiaries", "benefits",
          "eligibility", "documents", "procedure", "department", "portal_url", "source_url",
          "publication_date", "last_verified", "application_available", "rules_complete", "source_title", "translations"}

def validate(patch):
    if set(patch) - {"slug", "name", "status", "data"}:
        raise ValueError("Unknown update fields")
    if not patch.get("slug") or set(patch.get("data", {})) - FIELDS:
        raise ValueError("A slug and supported data fields are required")
    if "status" in patch and patch["status"] not in STATUSES:
        raise ValueError("Unknown status")
    data = patch.get("data", {})
    for rule in data.get("eligibility", []):
        if not all(k in rule for k in ["field", "operator", "value", "source", "label"]):
            raise ValueError("Each rule needs a field, operator, value, source and label")
        if rule["operator"] not in {"eq", "gte", "lte", "gt", "lt", "in", "between"} or not rule["source"]:
            raise ValueError("Invalid rule operator or missing source")

def update_sqlite(patch):
    with closing(sqlite3.connect(DB)) as db, db:
        db.row_factory = sqlite3.Row
        row = db.execute("SELECT * FROM schemes WHERE slug=?", (patch["slug"],)).fetchone()
        if not row:
            raise ValueError("Unknown scheme slug")
        data = json.loads(row["data"])
        data.update(patch.get("data", {}))
        status = patch.get("status", row["status"])
        if status == "Active / Current" and not all(data.get(k) for k in ["source_url", "source_title", "last_verified"]):
            raise ValueError("Active records require source and verification details")
        if data.get("application_available") and (status != "Active / Current" or not data.get("portal_url")):
            raise ValueError("Application availability requires an active record and portal URL")
        db.execute("UPDATE schemes SET name=?, status=?, data=?, updated_at=CURRENT_TIMESTAMP WHERE slug=?",
                   (patch.get("name", row["name"]), status, json.dumps(data, ensure_ascii=False), patch["slug"]))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("file", type=Path, help="JSON array of updates")
    args = parser.parse_args()
    initialize()
    patches = json.loads(args.file.read_text(encoding="utf-8"))
    failed = 0
    for patch in patches:
        try:
            validate(patch)
            if os.getenv("DATABASE_URL"):
                from .sqlalchemy_store import update_record
                from ..main import all_schemes
                existing = next((s for s in all_schemes() if s["slug"] == patch["slug"]), None)
                if not existing:
                    raise ValueError("Unknown scheme slug")
                combined = {**existing, **patch.get("data", {})}
                status = patch.get("status", existing["status"])
                if status == "Active / Current" and not all(combined.get(k) for k in ["source_url", "source_title", "last_verified"]):
                    raise ValueError("Active records require source and verification details")
                if combined.get("application_available") and (status != "Active / Current" or not combined.get("portal_url")):
                    raise ValueError("Application availability requires an active record and portal URL")
                update_record(patch["slug"], patch)
            else:
                update_sqlite(patch)
            print("Updated", patch["slug"])
        except (ValueError, KeyError, TypeError) as exc:
            failed += 1
            print("Failed", patch.get("slug", "?"), str(exc))
    print(f"{len(patches)-failed} updated, {failed} failed")
    if failed:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
