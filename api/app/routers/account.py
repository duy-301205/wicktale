from typing import Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

from app.dependencies import Admin, Database, Member

router = APIRouter(prefix="/v1", tags=["account"])


class Account(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    email: str
    bio: str | None
    role: Literal["member", "admin"]


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=1, max_length=100)
    bio: str | None = Field(default=None, max_length=1000)


@router.get("/me")
def me(user: Member) -> Account:
    return Account.model_validate(user)


@router.patch("/me")
def update_profile(payload: ProfileUpdate, user: Member, session: Database) -> Account:
    user.name = payload.name
    if "bio" in payload.model_fields_set:
        user.bio = payload.bio
    session.commit()
    return Account.model_validate(user)


@router.get("/admin/me")
def admin_me(user: Admin) -> Account:
    return Account.model_validate(user)
