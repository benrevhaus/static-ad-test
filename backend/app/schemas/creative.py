from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.tag import TagResponse


class CreativeCreate(BaseModel):
    template_id: Optional[int] = None
    generated_image_id: Optional[int] = None
    headline: Optional[str] = None
    body_text: Optional[str] = None
    discount: Optional[str] = None
    discount_code: Optional[str] = None
    cta_text: Optional[str] = None
    cta_url: Optional[str] = None
    brand_footer: Optional[str] = None
    color_palette: str = "brand_default"
    custom_colors: dict = {}
    font_preset: str = "elegant"
    width: int = 1500
    height: int = 500
    saved_prompt_config: dict = {}
    generate_variations: bool = False


class CreativeUpdate(BaseModel):
    headline: Optional[str] = None
    body_text: Optional[str] = None
    discount: Optional[str] = None
    discount_code: Optional[str] = None
    cta_text: Optional[str] = None
    cta_url: Optional[str] = None
    brand_footer: Optional[str] = None
    color_palette: Optional[str] = None
    custom_colors: Optional[dict] = None
    font_preset: Optional[str] = None
    is_favorite: Optional[bool] = None


class CreativeResponse(BaseModel):
    id: int
    template_id: Optional[int] = None
    generated_image_id: Optional[int] = None
    headline: Optional[str] = None
    body_text: Optional[str] = None
    discount: Optional[str] = None
    discount_code: Optional[str] = None
    cta_text: Optional[str] = None
    cta_url: Optional[str] = None
    brand_footer: Optional[str] = None
    color_palette: str
    custom_colors: dict
    font_preset: str
    width: int
    height: int
    export_url_image: Optional[str] = None
    export_url_pdf: Optional[str] = None
    is_favorite: bool
    tags: list[TagResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class CreativeListResponse(BaseModel):
    creatives: list[CreativeResponse]
    total: int


class BulkDeleteRequest(BaseModel):
    creative_ids: Optional[list[int]] = None
    tag_id: Optional[int] = None
    untagged_only: bool = False
