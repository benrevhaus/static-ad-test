from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ImageGenerateRequest(BaseModel):
    header_theme: Optional[str] = None
    product_category: Optional[str] = None
    mood: Optional[str] = None
    subject_description: Optional[str] = None
    background_imagery: Optional[str] = None
    dominant_colors: Optional[str] = None
    additional_notes: Optional[str] = None
    width: int = 1500
    height: int = 500
    prompt_config_id: Optional[int] = None


class ImageGenerateResponse(BaseModel):
    id: int
    status: str
    canva_image_url: Optional[str] = None
    claude_refined_prompt: Optional[str] = None
    filled_master_prompt: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ImageStatusResponse(BaseModel):
    id: int
    status: str
    canva_image_url: Optional[str] = None
    error_message: Optional[str] = None

    model_config = {"from_attributes": True}
