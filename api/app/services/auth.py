import os
from functools import lru_cache
from typing import Literal
from uuid import UUID

import jwt
from pydantic import BaseModel, Field
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import User

ALGORITHMS = ("ES256", "RS256")


class Identity(BaseModel):
    sub: UUID
    email: str = Field(min_length=1, max_length=320)
    role: Literal["authenticated"]
    is_anonymous: Literal[False] = False
    user_metadata: dict[str, object] = Field(default_factory=dict)


@lru_cache
def jwks_client(issuer: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(f"{issuer}/.well-known/jwks.json", timeout=3)


def get_issuer() -> str | None:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    return f"{url}/auth/v1" if url.startswith("https://") else None


def verify_token(token: str, issuer: str) -> Identity:
    header = jwt.get_unverified_header(token)
    if header.get("alg") not in ALGORITHMS or not isinstance(header.get("kid"), str):
        raise jwt.InvalidTokenError("Unsupported JWT header")
    key = jwks_client(issuer).get_signing_key_from_jwt(token)
    claims = jwt.decode(
        token,
        key,
        algorithms=ALGORITHMS,
        audience="authenticated",
        issuer=issuer,
        options={"require": ["sub", "exp", "iss", "aud"]},
    )
    return Identity.model_validate(claims)


def ensure_user(session: Session, identity: Identity) -> User:
    user = session.get(User, identity.sub)
    if user is not None and user.email == identity.email:
        return user
    name = identity.user_metadata.get("name")
    display_name = name.strip()[:100] if isinstance(name, str) else ""
    create = insert(User).values(
        id=identity.sub,
        email=identity.email,
        name=display_name or identity.email.split("@", 1)[0][:100] or "Bạn đọc",
    )
    upsert = create.on_conflict_do_update(
        index_elements=[User.id], set_={"email": create.excluded.email}
    ).returning(User)
    user = session.scalars(upsert, execution_options={"populate_existing": True}).one()
    session.commit()
    return user
