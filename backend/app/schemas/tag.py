from pydantic import BaseModel
from datetime import datetime


class TagCreate(BaseModel):
    name: str
    color: str = "#4A7C59"


class TagResponse(BaseModel):
    id: int
    name: str
    color: str
    created_at: datetime

    model_config = {"from_attributes": True}
