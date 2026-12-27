import json
import os
import urllib.error
import urllib.parse
import urllib.request
from functools import lru_cache
from pathlib import Path

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

bearer = HTTPBearer(auto_error=False)

@lru_cache(maxsize=1)
def frontend_public_config() -> dict:
    """Reuse only the frontend's public Supabase settings in local development."""
    from dotenv import dotenv_values
    directory = Path(__file__).resolve().parents[2] / "frontend"
    values = {}
    for filename in (".env", ".env.local", ".env.development", ".env.development.local"):
        path = directory / filename
        if path.is_file():
            config = dotenv_values(path, interpolate=False)
            for key in ("VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"):
                if config.get(key):
                    values[key] = config[key]
    key = values.get("VITE_SUPABASE_PUBLISHABLE_KEY", "")
    if key.startswith("sb_secret_"):
        return {}
    return values


def supabase_url() -> str:
    return (os.getenv("SUPABASE_URL") or os.getenv("VITE_SUPABASE_URL")
            or frontend_public_config().get("VITE_SUPABASE_URL") or "").strip().rstrip("/")


def supabase_anon_key() -> str:
    return (os.getenv("SUPABASE_ANON_KEY") or os.getenv("VITE_SUPABASE_PUBLISHABLE_KEY")
            or frontend_public_config().get("VITE_SUPABASE_PUBLISHABLE_KEY") or "").strip()


def supabase_jwt_secret() -> str:
    return os.getenv("SUPABASE_JWT_SECRET") or ""


def auth_configured() -> bool:
    return bool(supabase_url() or supabase_jwt_secret())


def issuer() -> str | None:
    url = supabase_url()
    return f"{url}/auth/v1" if url else None


@lru_cache(maxsize=1)
def jwks_client() -> PyJWKClient | None:
    url = supabase_url()
    if not url:
        return None
    return PyJWKClient(f"{url}/auth/v1/.well-known/jwks.json", cache_keys=True)


def verify_access_token(token: str) -> dict:
    audiences = ["authenticated"]
    iss = issuer()
    decode_options = {"require": ["exp", "sub"]}
    secret = supabase_jwt_secret()
    if secret:
        try:
            return jwt.decode(
                token,
                secret,
                algorithms=["HS256"],
                audience=audiences,
                issuer=iss,
                options=decode_options if iss else {**decode_options, "verify_iss": False},
            )
        except jwt.ExpiredSignatureError as exc:
            raise HTTPException(401, "Session expired") from exc
        except jwt.InvalidTokenError:
            pass
    else:
        # Legacy Supabase projects may use HS256 without publishing a
        # symmetric key in JWKS. Ask Supabase Auth to validate the session.
        try:
            algorithm = jwt.get_unverified_header(token).get("alg")
        except jwt.InvalidTokenError as exc:
            raise HTTPException(401, "Invalid or missing authentication token") from exc
        if algorithm == "HS256" and supabase_url() and supabase_anon_key():
            request = urllib.request.Request(
                f"{supabase_url()}/auth/v1/user",
                headers={"Authorization": f"Bearer {token}", "apikey": supabase_anon_key()},
            )
            try:
                with urllib.request.urlopen(request, timeout=8) as response:
                    user = json.loads(response.read().decode("utf-8"))
                if not user.get("id"):
                    raise ValueError("Missing user ID")
                return {"sub": user["id"], "email": user.get("email")}
            except (urllib.error.URLError, TimeoutError, ValueError) as exc:
                raise HTTPException(401, "Invalid or expired session") from exc
    client = jwks_client()
    if client is None:
        raise HTTPException(401, "Invalid or missing authentication token")
    try:
        signing_key = client.get_signing_key_from_jwt(token)
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256", "ES256", "ES384"],
            audience=audiences,
            issuer=iss,
            options=decode_options if iss else {**decode_options, "verify_iss": False},
        )
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(401, "Session expired") from exc
    except Exception as exc:
        raise HTTPException(401, "Invalid or missing authentication token") from exc


def _credentials_token(credentials: HTTPAuthorizationCredentials | None) -> str | None:
    if credentials is None or credentials.scheme.lower() != "bearer":
        return None
    return credentials.credentials


async def get_optional_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not auth_configured():
        return None
    token = _credentials_token(credentials)
    if not token:
        return None
    claims = verify_access_token(token)
    return {"id": claims.get("sub"), "email": claims.get("email"), "claims": claims, "token": token}


async def require_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not auth_configured():
        return None
    token = _credentials_token(credentials)
    if not token:
        raise HTTPException(401, "Authentication required")
    claims = verify_access_token(token)
    user_id = claims.get("sub")
    if not user_id:
        raise HTTPException(401, "Invalid or missing authentication token")
    return {"id": user_id, "email": claims.get("email"), "claims": claims, "token": token}


def fetch_profile(user_id: str, access_token: str) -> dict | None:
    url = supabase_url()
    key = supabase_anon_key()
    if not url or not key:
        return None
    request = urllib.request.Request(
        f"{url}/rest/v1/profiles?id=eq.{urllib.parse.quote(user_id)}&select=*",
        headers={
            "Authorization": f"Bearer {access_token}",
            "apikey": key,
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            rows = json.loads(response.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError):
        return None
    if not rows:
        return None
    return rows[0]


def trusted_role(profile: dict | None) -> str:
    if profile and profile.get("role") == "admin":
        return "admin"
    return "citizen"


async def require_admin(user=Depends(require_user)):
    if not auth_configured():
        raise HTTPException(403, "Administrator access is not configured")
    if user is None:
        raise HTTPException(401, "Authentication required")
    access = fetch_admin_access(user["token"])
    if not access or access.get("status") != "approved":
        raise HTTPException(403, "Access denied")
    return {**user, "access": access, "role": "admin"}


def fetch_admin_access(access_token: str) -> dict | None:
    url, key = supabase_url(), supabase_anon_key()
    if not url or not key:
        return None
    request = urllib.request.Request(
        f"{url}/rest/v1/rpc/admin_my_access", data=b"{}",
        headers={"Authorization": f"Bearer {access_token}", "apikey": key,
                 "Content-Type": "application/json"}, method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            result = json.loads(response.read().decode("utf-8"))
            return result if isinstance(result, dict) else None
    except (urllib.error.URLError, TimeoutError, ValueError):
        return None


def require_permission(permission: str):
    async def check(admin=Depends(require_admin)):
        access = admin["access"]
        if access.get("level") != "super_admin" and permission not in access.get("permissions", []):
            raise HTTPException(403, "Permission denied")
        return admin
    return check
