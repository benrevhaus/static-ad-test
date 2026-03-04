from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class TemplateCreate(BaseModel):
    name: str
    category: str = "general"
    width: int = 1500
    height: int = 500
    thumbnail_url: Optional[str] = None
    layout_config: dict = {}
    source: str = "manual"


class TemplateResponse(BaseModel):
    id: int
    name: str
    category: str
    width: int
    height: int
    thumbnail_url: Optional[str] = None
    layout_config: dict
    is_active: bool
    source: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TemplateListResponse(BaseModel):
    templates: list[TemplateResponse]
    total: int
