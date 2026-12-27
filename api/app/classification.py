from typing import Annotated, Literal

from pydantic import BaseModel, Field

StoryFormat = Literal[
    "short_story",
    "novella",
    "novel",
    "collection",
    "prose",
    "literary_essay",
    "poetry",
    "verse_narrative",
    "memoir",
]
StoryOrigin = Literal["vietnamese", "foreign", "folklore", "original"]


class StoryClassification(BaseModel):
    format: StoryFormat | None = None
    origin: StoryOrigin | None = None
    country: Annotated[str, Field(min_length=1, max_length=100)] | None = None
    publication_year: Annotated[int, Field(strict=True, ge=1, le=9999)] | None = None
    literary_period: Annotated[str, Field(min_length=1, max_length=100)] | None = None
