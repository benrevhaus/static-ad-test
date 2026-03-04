from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PromptConfigCreate(BaseModel):
    name: str = "Default Master Prompt"
    master_prompt_template: str
    description: Optional[str] = None


class PromptConfigUpdate(BaseModel):
    name: Optional[str] = None
    master_prompt_template: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


class PromptConfigResponse(BaseModel):
    id: int
    name: str
    master_prompt_template: str
    description: Optional[str] = None
    is_active: bool
    version: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
