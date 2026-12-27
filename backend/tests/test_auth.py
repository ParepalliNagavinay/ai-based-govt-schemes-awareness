import os
import time
import unittest
import json
from unittest.mock import patch

import jwt
from fastapi import HTTPException
from httpx import ASGITransport, AsyncClient

from backend.app import auth as auth_mod
from backend.app import main


def make_token(sub="user-1", secret="test-secret", **extra):
    payload = {
        "sub": sub,
        "email": "citizen@example.org",
        "role": "authenticated",
        "aud": "authenticated",
        "exp": int(time.time()) + 3600,
        **extra,
    }
    return jwt.encode(payload, secret, algorithm="HS256")


class AuthDependencyTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        auth_mod.jwks_client.cache_clear()
        self.env = patch.dict(os.environ, {
            "SUPABASE_JWT_SECRET": "test-secret",
            "SUPABASE_URL": "https://example.supabase.co",
        }, clear=False)
        self.env.start()

    async def asyncTearDown(self):
        self.env.stop()
        auth_mod.jwks_client.cache_clear()

    def test_valid_token(self):
        claims = auth_mod.verify_access_token(make_token(iss="https://example.supabase.co/auth/v1"))
        self.assertEqual(claims["sub"], "user-1")

    def test_expired_token(self):
        token = make_token(iss="https://example.supabase.co/auth/v1", exp=int(time.time()) - 10)
        with self.assertRaises(HTTPException) as raised:
            auth_mod.verify_access_token(token)
        self.assertEqual(raised.exception.status_code, 401)

    def test_wrong_secret(self):
        token = make_token(secret="other", iss="https://example.supabase.co/auth/v1")
        with self.assertRaises(HTTPException) as raised:
            auth_mod.verify_access_token(token)
        self.assertEqual(raised.exception.status_code, 401)

    def test_legacy_token_validated_by_supabase_when_no_jwt_secret(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "supabase_jwt_secret", return_value=""), \
             patch.object(auth_mod, "supabase_anon_key", return_value="test-public-key"), \
             patch.object(auth_mod.urllib.request, "urlopen") as open_url:
            open_url.return_value.__enter__.return_value.read.return_value = json.dumps(
                {"id": "user-1", "email": "citizen@example.org"}
            ).encode()
            self.assertEqual(auth_mod.verify_access_token(token)["sub"], "user-1")
            open_url.assert_called_once()

    async def test_sensitive_api_requires_bearer(self):
        transport = ASGITransport(app=main.app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/api/eligibility/check", json={"scheme_id": 1, "answers": {}})
        self.assertEqual(response.status_code, 401)

    async def test_image_upload_rejects_citizen(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        transport = ASGITransport(app=main.app)
        with patch.object(auth_mod, "fetch_admin_access", return_value={"status": "pending", "level": "admin"}):
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.put("/api/admin/schemes/1/image", content=b"image",
                                            headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 403)

    async def test_admin_route_rejects_citizen(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "fetch_profile", return_value={"role": "citizen"}):
            transport = ASGITransport(app=main.app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.get("/api/admin/reports", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 403)

    async def test_admin_route_allows_database_role(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "fetch_admin_access", return_value={"status": "approved", "level": "super_admin"}):
            transport = ASGITransport(app=main.app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.get("/api/admin/reports", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 200)
        self.assertIn("total", response.json())

    async def test_admin_permissions_are_enforced(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "fetch_admin_access", return_value={
            "status": "approved", "level": "admin", "permissions": ["users.read"]
        }):
            transport = ASGITransport(app=main.app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.get("/api/admin/reports", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 403)

    async def test_suspended_admin_cannot_access_admin_api(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "fetch_admin_access", return_value={
            "status": "suspended", "level": "super_admin", "permissions": ["analytics.read"]
        }):
            transport = ASGITransport(app=main.app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.get("/api/admin/reports", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 403)

    async def test_scheme_write_requires_permission(self):
        token = make_token(iss="https://example.supabase.co/auth/v1")
        with patch.object(auth_mod, "fetch_admin_access", return_value={
            "status": "approved", "level": "admin", "permissions": ["schemes.read"]
        }):
            transport = ASGITransport(app=main.app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                response = await client.patch("/api/admin/schemes/1",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"name": "Example", "status": "Needs Verification", "description": "Example"})
        self.assertEqual(response.status_code, 403)


if __name__ == "__main__":
    unittest.main()
