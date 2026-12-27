import json
import logging
import os
import sqlite3
from contextlib import asynccontextmanager, closing
from pathlib import Path
from typing import Any
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

from .auth import require_admin, require_permission, require_user
from .contact_mail import EMAIL_PATTERN, SUBJECTS, MailConfigurationError, MailDeliveryError, send_contact_email
from .database.seed_schemes import DB, initialize

logger = logging.getLogger(__name__)
WEB = Path(__file__).resolve().parents[2] / "frontend" / "public"
DIST = WEB.parent / "dist"

@asynccontextmanager
async def lifespan(app):
    initialize()
    yield

app = FastAPI(title="SchemeSaathi", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://ai-based-govt-schemes-awareness-git-main-nagavinay-s-projects.vercel.app",
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
def unpack(row):
    result = dict(row)
    result.update(json.loads(result.pop("data")))
    return result

def all_schemes():
    if os.getenv("DATABASE_URL"):
        from .database.sqlalchemy_store import list_schemes
        return list_schemes()
    with closing(sqlite3.connect(DB)) as db:
        db.row_factory = sqlite3.Row
        return [unpack(row) for row in db.execute("SELECT * FROM schemes ORDER BY id")]

@app.get("/api/schemes/categories")
def categories():
    return sorted({s["category"] for s in all_schemes()})

@app.get("/api/stats")
def stats():
    records = all_schemes()
    return {"total": len(records), "states": {state: sum(s["state"] == state for s in records)
            for state in ["Andhra Pradesh", "Telangana"]},
            "categories": len({s["category"] for s in records})}

@app.get("/api/schemes")
@app.get("/api/schemes/search")
def directory(q: str = "", state: str = "", category: str = "", status: str = "",
              government_type: str = "", occupation: str = "", income: float | None = Query(None, ge=0), sort: str = "default",
              page: int = Query(1, ge=1), limit: int = Query(12, ge=1, le=100)):
    records = all_schemes()
    if q:
        term = q.casefold().strip()
        records = [s for s in records if term in " ".join(str(s.get(k) or "") for k in
                   ["name", "category", "description", "beneficiaries", "benefits", "department", "state"]).casefold()]
    for key, value in [("state", state), ("category", category), ("status", status), ("government_type", government_type)]:
        if value:
            records = [s for s in records if s[key] == value]
    for field, value in [("occupation", occupation), ("income", income)]:
        if value is not None and value != "":
            records = [s for s in records if any(
                r.get("field") == field and evaluate(r, {field: value}) == "Matched"
                for r in s["eligibility"])]
    if sort == "name":
        records.sort(key=lambda s: s["name"].casefold())
    elif sort == "recent":
        records.sort(key=lambda s: s["updated_at"], reverse=True)
    total = len(records)
    return {"items": records[(page-1)*limit:page*limit], "total": total, "page": page, "limit": limit}

@app.get("/api/schemes/{scheme_id}")
def detail(scheme_id: int):
    for scheme in all_schemes():
        if scheme["id"] == scheme_id:
            return scheme
    raise HTTPException(404, "Scheme not found")

class CheckRequest(BaseModel):
    scheme_id: int
    answers: dict[str, Any] = Field(default_factory=dict)

def evaluate(rule, answers):
    value = answers.get(rule.get("field"))
    target = rule.get("value")
    if value is None or value == "" or not rule.get("source"):
        return "Needs Verification"
    try:
        op = rule.get("operator")
        if op == "eq":
            if isinstance(target, bool):
                if isinstance(value, str) and value.lower() in {"true", "false"}:
                    value = value.lower() == "true"
                if not isinstance(value, bool):
                    return "Needs Verification"
            elif isinstance(target, (int, float)):
                value = float(value)
            if isinstance(value, str) and isinstance(target, str):
                matched = value.casefold().strip() == target.casefold().strip()
            else:
                matched = value == target
        elif op == "gte": matched = float(value) >= float(target)
        elif op == "lte": matched = float(value) <= float(target)
        elif op == "gt": matched = float(value) > float(target)
        elif op == "lt": matched = float(value) < float(target)
        elif op == "in":
            if not isinstance(target, list):
                return "Needs Verification"
            if target and isinstance(target[0], (int, float)) and not isinstance(target[0], bool):
                value = float(value)
            matched = value in target
        elif op == "between": matched = float(target[0]) <= float(value) <= float(target[1])
        else: return "Needs Verification"
    except (ValueError, TypeError, IndexError):
        return "Needs Verification"
    return "Matched" if matched else "Not Matched"

def evaluate_conditions(rules, answers, complete):
    conditions = [{"condition": r.get("label", r.get("field")), "result": evaluate(r, answers),
                   "source": r.get("source"), "group": r.get("group", "default")} for r in rules]
    groups = {}
    for c in conditions:
        groups.setdefault(c["group"], []).append(c["result"])
    # Conditions within each group are ANDed. Groups are ORed.
    group_results = [
        "Not Matched" if "Not Matched" in values else
        "Needs Verification" if "Needs Verification" in values else "Matched"
        for values in groups.values()
    ]
    if not complete or not group_results:
        summary = "More Information Required"
    elif "Matched" in group_results:
        summary = "Matched"
    elif all(r == "Not Matched" for r in group_results):
        summary = "Not Matched"
    else:
        summary = "More Information Required"
    return conditions, summary

@app.get("/api/me")
def me(user=Depends(require_user)):
    if user is None:
        return {"id": None, "email": None, "role": "citizen"}
    from .auth import fetch_profile, fetch_admin_access
    profile = fetch_profile(user["id"], user["token"])
    access = fetch_admin_access(user["token"])
    return {
        "id": user["id"],
        "email": user.get("email"),
        "role": "admin" if access and access.get("status") == "approved" else "citizen",
        "profile": profile,
    }


class SchemeEdit(BaseModel):
    name: str = Field(min_length=1, max_length=300)
    status: str
    description: str = Field(min_length=1, max_length=10000)


@app.patch("/api/admin/schemes/{scheme_id}")
def admin_edit_scheme(scheme_id: int, body: SchemeEdit,
                      admin=Depends(require_permission("schemes.write"))):
    from .database.manage_schemes import validate, update_sqlite
    existing = detail(scheme_id)
    patch = {"slug": existing["slug"], "name": body.name.strip(), "status": body.status,
             "data": {"description": body.description.strip()}}
    if not patch["name"] or not patch["data"]["description"]:
        raise HTTPException(422, "Name and description are required")
    try:
        validate(patch)
        combined = {**existing, **patch["data"]}
        if body.status == "Active / Current" and not all(combined.get(k) for k in
                ("source_url", "source_title", "last_verified")):
            raise ValueError("Active records require source and verification details")
        if combined.get("application_available") and body.status != "Active / Current":
            patch["data"]["application_available"] = False
        if os.getenv("DATABASE_URL"):
            from .database.sqlalchemy_store import update_record
            update_record(existing["slug"], patch)
        else:
            update_sqlite(patch)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    return detail(scheme_id)

@app.get("/api/admin/users")
def admin_users(admin=Depends(require_admin)):
    return {"message": "User records are stored in Supabase Auth and the profiles table.", "admin_id": admin["id"]}

@app.get("/api/admin/reports")
def admin_reports(admin=Depends(require_permission("analytics.read"))):
    records = all_schemes()
    return {
        "total": len(records),
        "states": {state: sum(s["state"] == state for s in records) for state in ["Andhra Pradesh", "Telangana"]},
        "categories": len({s["category"] for s in records}),
        "admin_id": admin["id"],
    }

@app.put("/api/admin/schemes/{scheme_id}/image")
async def admin_upload_image(scheme_id: int, request: Request, admin=Depends(require_permission("schemes.write"))):
    from .scheme_images import MAX_BYTES, upload_image
    data = bytearray()
    async for chunk in request.stream():
        if len(data) + len(chunk) > MAX_BYTES:
            raise HTTPException(413, "Image exceeds the 2 MB limit.")
        data.extend(chunk)
    return await run_in_threadpool(upload_image, scheme_id, bytes(data), admin["token"])

@app.delete("/api/admin/schemes/{scheme_id}/image")
def admin_remove_image(scheme_id: int, admin=Depends(require_permission("schemes.write"))):
    from .scheme_images import remove_image
    return remove_image(scheme_id, admin["token"])

@app.post("/api/eligibility/check")
def check(body: CheckRequest, user=Depends(require_user)):
    scheme = detail(body.scheme_id)
    results, summary = evaluate_conditions(scheme["eligibility"], body.answers, scheme["rules_complete"])
    return {"summary": summary, "conditions": results,
            "disclaimer": "Eligibility results are indicative only and do not guarantee government approval. Final eligibility is determined by the relevant government department."}

@app.post("/api/recommendations")
def recommendations(profile: dict[str, Any], user=Depends(require_user)):
    results = []
    for s in all_schemes():
        if profile.get("state") and s["state"] != profile["state"]:
            continue
        checks, summary = evaluate_conditions(s["eligibility"], profile, s["rules_complete"])
        if summary == "Not Matched":
            continue
        results.append({"scheme": s, "conditions": checks,
                        "summary": summary})
    return results

class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=254)
    phone: str = Field(default="", max_length=25)
    subject: str = "General enquiry"
    message: str = Field(min_length=10, max_length=1000)

    @field_validator("email")
    @classmethod
    def valid_email(cls, value):
        if not EMAIL_PATTERN.fullmatch(value):
            raise ValueError("Enter a valid email address")
        return value

    @field_validator("subject")
    @classmethod
    def valid_subject(cls, value):
        if value not in SUBJECTS:
            raise ValueError("Select a valid subject")
        return value

@app.post("/api/contact")
def contact(body: Contact, user=Depends(require_user)):
    # Keep the existing database schema while retaining the additional form fields.
    stored = body.model_copy(update={"message": f"Subject: {body.subject}\nPhone: {body.phone or 'Not provided'}\n\n{body.message}"})
    if os.getenv("DATABASE_URL"):
        from .database.sqlalchemy_store import save_contact
        save_contact(stored)
    else:
        with closing(sqlite3.connect(DB)) as db, db:
            db.execute("INSERT INTO contact_messages(name,email,message) VALUES(?,?,?)",
                       (stored.name, stored.email, stored.message))
    provider = os.getenv("CONTACT_DELIVERY_PROVIDER", "resend").strip().lower()
    if provider == "emailjs":
        # The browser sends the notification after the database save succeeds.
        return {"message": "Your message was saved.", "delivery_provider": "emailjs"}
    if provider != "resend":
        raise HTTPException(503, "Contact email delivery is not configured.")
    try:
        send_contact_email(body, user_id=user.get("id") if user else None)
    except MailConfigurationError as exc:
        logger.warning("Contact email delivery skipped: Resend configuration is invalid or incomplete")
        detail = str(exc) or "Email delivery is not configured. Please use the contact email directly."
        raise HTTPException(503, detail) from exc
    except MailDeliveryError as exc:
        logger.warning("Contact email delivery failed")
        raise HTTPException(502, str(exc)) from exc
    except (OSError, ValueError) as exc:
        logger.warning("Contact email delivery failed unexpectedly")
        raise HTTPException(502, "Your message was saved, but email delivery failed. Please try again later.") from exc
    return {"message": "Your message was sent successfully."}

@app.get("/static/app.js")
def app_module():
    return FileResponse(WEB.parent / "src" / "app.js", media_type="text/javascript")

class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    language: str = "en"
    scheme_id: int | None = None

@app.post("/api/ai/chat")
def ai_chat(body: ChatRequest, user=Depends(require_user)):
    from .ai import answer_question, AIUnavailable
    try:
        return answer_question(body, all_schemes())
    except AIUnavailable as exc:
        raise HTTPException(503, str(exc)) from exc

app.mount("/static", StaticFiles(directory=WEB), name="static")

@app.get("/styles.css")
def styles():
    return FileResponse(WEB / "styles.css", media_type="text/css")

@app.get("/brand.svg")
def brand():
    return FileResponse(WEB / "brand.svg", media_type="image/svg+xml")

if (DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

@app.get("/")
def home():
    return FileResponse(DIST / "index.html" if (DIST / "index.html").exists() else Path(__file__).with_name("standalone.html"))
