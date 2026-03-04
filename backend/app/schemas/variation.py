from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class VariationResponse(BaseModel):
    id: int
    parent_creative_id: int
    template_id: Optional[int] = None
    generated_image_id: Optional[int] = None
    variation_type: str
    preview_url: Optional[str] = None
    export_url_image: Optional[str] = None
    metadata: dict
    created_at: datetime

    model_config = {"from_attributes": True}
