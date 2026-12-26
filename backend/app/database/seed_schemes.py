"""Seed only the names and status notes supplied in the project brief."""
import json
import os
import re
import sqlite3
from contextlib import closing
from pathlib import Path

DB = Path(__file__).resolve().parents[2] / "data" / "schemesaathi.sqlite3"

AP = [
    ("NTR Bharosa Pension Scheme", "Pension"),
    ("Annadata Sukhibhava–PM Kisan", "Agriculture"),
    ("Thalliki Vandanam", "Education"),
    ("Deepam 2.0", "Women Welfare"),
    ("Stree Shakti – Free Bus Travel", "Transport"),
    ("Aarogyasri", "Health"),
    ("Aadabidda Nidhi", "Women Welfare", "Proposed / Commitment"),
    ("Yuva Galam / Unemployment Assistance Commitment", "Employment", "Proposed / Commitment"),
    ("Mana Badi – Mana Bhavishyathu", "Education"),
    ("Dokka Seethamma Mid-Day Meal Scheme", "Food and Nutrition"),
    ("Bala Sanjeevani", "Health"),
    ("Aadarana", "Skill Development"),
    ("YSR Matsyakara Bharosa / Fishermen Support", "Financial Assistance"),
    ("Free Power for SC/ST Households", "Electricity"),
    ("Free Power for Eligible Weavers", "Electricity"),
    ("Free Power for Eligible Barbers", "Electricity"),
    ("Chandranna Bima", "Insurance"),
    ("YSR Rythu Bharosa – Legacy", "Agriculture", "Legacy / Historical"),
    ("Amma Vodi – Legacy", "Education", "Legacy / Historical"),
    ("Jagananna Vidya Deevena / Vasathi Deevena – Legacy", "Education", "Legacy / Historical"),
]
TS = [
    ("Mahalakshmi – Free Bus Travel", "Transport"),
    ("Mahalakshmi – Subsidised LPG", "Women Welfare"),
    ("Gruha Jyothi", "Electricity"),
    ("Cheyutha / Rajiv Aarogyasri", "Health"),
    ("Rythu Bharosa", "Agriculture"),
    ("Rythu Bima", "Insurance"),
    ("Indiramma Indlu", "Housing"),
    ("Indiramma Atmeeya Bharosa", "Financial Assistance"),
    ("Cheyutha Pensions", "Pension"),
    ("Kalyana Lakshmi", "Social Welfare"),
    ("Shaadi Mubarak", "Social Welfare"),
    ("Rajiv Yuva Vikasam", "Employment"),
    ("Indiramma Family Life Insurance", "Insurance", "Announced"),
    ("Free Electricity for Agriculture", "Electricity"),
    ("Kalyana Lakshmi / Shaadi Mubarak Disability Marriage Incentive", "Social Welfare"),
    ("Pre-Matric Scholarships", "Education"),
    ("Post-Matric Scholarships", "Education"),
    ("Economic Rehabilitation Scheme", "Financial Assistance"),
    ("Arogya Lakshmi / ICDS Nutrition Services", "Food and Nutrition"),
    ("Bangaru Thalli – Legacy / Historical Programme", "Women Welfare", "Legacy / Historical"),
]

SCHEMA = """
CREATE TABLE IF NOT EXISTS schemes (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE,
 state TEXT NOT NULL, category TEXT NOT NULL, status TEXT NOT NULL,
 data TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS schemes_state_category ON schemes(state, category);
CREATE TABLE IF NOT EXISTS contact_messages (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
 message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""

def seed_records():
    for state, prefix, entries in [("Andhra Pradesh", "ap", AP), ("Telangana", "ts", TS)]:
        for entry in entries:
            name, category = entry[:2]
            status = entry[2] if len(entry) > 2 else "Needs Verification"
            slug = prefix + "-" + re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
            data = {
                "government_type": "Central Government / Joint Scheme" if "PM Kisan" in name else "State Government",
                "description": f"{name} is listed in the project reference under {category.lower()}. Details and current availability require confirmation from the responsible department.",
                "beneficiaries": "Refer to the official notification for beneficiary criteria.",
                "benefits": "Please check the latest official government notification for the current benefit amount.",
                "eligibility": [], "documents": [], "procedure": "Contact the responsible government department for current application instructions.",
                "department": None, "portal_url": None, "source_url": None,
                "publication_date": None, "last_verified": None,
                "application_available": False, "rules_complete": False,
                "source_title": "Project master prompt (scheme list)",
                "short_description": f"A {category.lower()} programme listed for {state}.",
            }
            yield dict(name=name, slug=slug, state=state, category=category, status=status, data=data)

def initialize(path=DB):
    if os.getenv("DATABASE_URL"):
        from .sqlalchemy_store import initialize_store
        return initialize_store()
    path.parent.mkdir(parents=True, exist_ok=True)
    counts = {"inserted": 0, "existing": 0}
    with closing(sqlite3.connect(path)) as db, db:
        db.executescript(SCHEMA)
        for record in seed_records():
            name, slug, state, category, status = (record[k] for k in ["name", "slug", "state", "category", "status"])
            data = record["data"]
            cur = db.execute("INSERT OR IGNORE INTO schemes(name,slug,state,category,status,data) VALUES(?,?,?,?,?,?)",
                             (name, slug, state, category, status, json.dumps(data, ensure_ascii=False)))
            counts["inserted" if cur.rowcount else "existing"] += 1
    return counts

if __name__ == "__main__":
    print(initialize())
