"""Admin-only image management using the existing private user session and Storage RLS."""
import io
import json
import os
import re
import sqlite3
from contextlib import closing
import urllib.error
import urllib.parse
import urllib.request
import uuid

from fastapi import HTTPException
from PIL import Image, UnidentifiedImageError
from sqlalchemy import inspect, text

from .auth import supabase_anon_key, supabase_url
from .database.sqlalchemy_store import engine

BUCKET = "scheme-assets"
MAX_BYTES = 2 * 1024 * 1024
FORMATS = {"PNG": ("png", "image/png"), "JPEG": ("jpg", "image/jpeg"), "WEBP": ("webp", "image/webp")}


def image_format(data: bytes):
    if not data or len(data) > MAX_BYTES:
        raise HTTPException(400, "Choose an image under 2 MB.")
    try:
        with Image.open(io.BytesIO(data)) as image:
            if image.format not in FORMATS or image.width * image.height > 16_000_000:
                raise HTTPException(400, "Use a PNG, JPEG or WebP image under 16 megapixels.")
            fmt = FORMATS[image.format]
            image.verify()
            return fmt
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(400, "Invalid image file.") from exc


def database_record(scheme_id):
    try:
        if not os.getenv("DATABASE_URL"):
            from .database.seed_schemes import DB
            with closing(sqlite3.connect(DB)) as db:
                db.row_factory = sqlite3.Row
                columns = {row["name"] for row in db.execute("PRAGMA table_info(schemes)")}
                if "image_url" not in columns:
                    raise HTTPException(503, "Apply the schemes image_url migration first.")
                row = db.execute("SELECT id, slug, state, image_url FROM schemes WHERE id=?",
                                 (scheme_id,)).fetchone()
            if not row:
                raise HTTPException(404, "Scheme not found.")
            return dict(row)
        db = engine()
        if db.dialect.name != "postgresql":
            raise HTTPException(503, "Configure the existing PostgreSQL DATABASE_URL first.")
        if "image_url" not in {c["name"] for c in inspect(db).get_columns("schemes")}:
            raise HTTPException(503, "Apply the schemes image_url migration first.")
        with db.connect() as connection:
            row = connection.execute(text(
                "SELECT id, slug, state, image_url FROM schemes WHERE id=:id"
            ), {"id": scheme_id}).mappings().first()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(503, "The scheme database is unavailable.") from exc
    if not row:
        raise HTTPException(404, "Scheme not found.")
    return dict(row)


def set_image_url(scheme_id, url):
    try:
        if not os.getenv("DATABASE_URL"):
            from .database.seed_schemes import DB
            with closing(sqlite3.connect(DB)) as db, db:
                result = db.execute("UPDATE schemes SET image_url=? WHERE id=?", (url, scheme_id))
                if result.rowcount != 1:
                    raise HTTPException(404, "Scheme not found.")
            return
        with engine().begin() as connection:
            result = connection.execute(text("UPDATE schemes SET image_url=:url WHERE id=:id"),
                                        {"url": url, "id": scheme_id})
            if result.rowcount != 1:
                raise HTTPException(404, "Scheme not found.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(503, "Could not save the scheme image URL.") from exc


def storage_request(method, path, token, data=None, content_type=None):
    base, key = supabase_url(), supabase_anon_key()
    if not base.startswith("https://") or not key:
        raise HTTPException(503, "Configure the Supabase project URL and publishable key on the server.")
    headers = {"apikey": key, "Authorization": f"Bearer {token}", "x-upsert": "false"}
    if content_type:
        headers["Content-Type"] = content_type
    endpoint = f"{base}/storage/v1/object/{BUCKET}/{path}"
    if method == "DELETE":
        endpoint = f"{base}/storage/v1/object/{BUCKET}"
        data = json.dumps({"prefixes": [path]}).encode()
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(endpoint, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            response.read()
    except (urllib.error.URLError, TimeoutError) as exc:
        raise HTTPException(502, "Storage rejected the request. Check bucket access and admin RLS policies.") from exc


def image_prefix(record):
    state = {"Andhra Pradesh": "andhra-pradesh", "Telangana": "telangana"}.get(record["state"])
    slug = record["slug"]
    if not state or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise HTTPException(400, "Unsupported scheme storage path.")
    return f"{state}/{slug}/"


def upload_image(scheme_id, data, token):
    extension, content_type = image_format(data)
    record = database_record(scheme_id)
    path = f"{image_prefix(record)}{uuid.uuid4().hex}.{extension}"
    storage_request("POST", path, token, data, content_type)
    url = f"{supabase_url()}/storage/v1/object/public/{BUCKET}/{path}"
    try:
        # Only link objects that are actually publicly readable.
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=20) as response:
            if response.status != 200:
                raise OSError("Object is not public")
        set_image_url(scheme_id, url)
    except (OSError, urllib.error.URLError, TimeoutError, HTTPException) as exc:
        try:
            storage_request("DELETE", path, token)
        except HTTPException:
            pass
        if isinstance(exc, HTTPException):
            raise
        raise HTTPException(502, "Public image could not be verified. Check bucket visibility.") from exc
    return {"image_url": url}


def remove_image(scheme_id, token):
    record = database_record(scheme_id)
    url = record.get("image_url") or ""
    prefix = f"{supabase_url()}/storage/v1/object/public/{BUCKET}/{image_prefix(record)}"
    # Never delete an arbitrary object or an image belonging to another scheme.
    path = url.removeprefix(f"{supabase_url()}/storage/v1/object/public/{BUCKET}/")
    owned = url.startswith(prefix) and re.fullmatch(
        re.escape(image_prefix(record)) + r"[0-9a-f]{32}\.(png|jpg|webp)", path
    )
    set_image_url(scheme_id, None)
    if owned:
        try:
            storage_request("DELETE", path, token)
        except HTTPException:
            return {"image_url": None, "warning": "Image unlinked; Storage cleanup failed."}
    return {"image_url": None}
