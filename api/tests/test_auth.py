from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient

from app.dependencies import authenticated_user
from app.main import app
from app.models import User
from app.services.auth import verify_token

ISSUER = "https://wicktale.example/auth/v1"


@pytest.mark.parametrize(
    "case", ["valid", "expired", "issuer", "audience", "signature"]
)
def test_verifies_supabase_jwt(monkeypatch: pytest.MonkeyPatch, case: str) -> None:
    private_key = ec.generate_private_key(ec.SECP256R1())
    verify_key = jwt.PyJWK.from_json(
        jwt.algorithms.ECAlgorithm.to_jwk(private_key.public_key())
    )
    monkeypatch.setattr(
        jwt.PyJWKClient, "get_signing_key_from_jwt", lambda _client, _token: verify_key
    )
    subject = uuid4()
    token = jwt.encode(
        {
            "sub": str(subject),
            "email": "reader@example.com",
            "exp": datetime.now(UTC)
            + timedelta(minutes=-5 if case == "expired" else 5),
            "aud": "anon" if case == "audience" else "authenticated",
            "iss": "https://other.example/auth/v1" if case == "issuer" else ISSUER,
            "role": "authenticated",
            "user_metadata": {"role": "admin"},
        },
        ec.generate_private_key(ec.SECP256R1()) if case == "signature" else private_key,
        algorithm="ES256",
        headers={"kid": "test"},
    )
    if case == "valid":
        assert verify_token(token, ISSUER).sub == subject
    else:
        with pytest.raises(jwt.InvalidTokenError):
            verify_token(token, ISSUER)


@pytest.mark.parametrize(("role", "expected"), [("member", 403), ("admin", 200)])
def test_admin_checks_database_role(role: str, expected: int) -> None:
    user = User(id=uuid4(), email="reader@example.com", name="Bạn đọc", role=role)
    app.dependency_overrides[authenticated_user] = lambda: user
    try:
        assert TestClient(app).get("/v1/admin/me").status_code == expected
    finally:
        app.dependency_overrides.pop(authenticated_user)
