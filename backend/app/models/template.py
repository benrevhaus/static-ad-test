from sqlalchemy import String, Integer, JSON, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, UTC
from app.core.database import Base


class Template(Base):
    __tablename__ = "templates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, default="general")
    width: Mapped[int] = mapped_column(Integer, default=1500)
    height: Mapped[int] = mapped_column(Integer, default=500)
    thumbnail_url: Mapped[str] = mapped_column(String(500), nullable=True)
    layout_config: Mapped[dict] = mapped_column(JSON, default=dict)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    source: Mapped[str] = mapped_column(String(100), default="manual")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(UTC))

    creatives: Mapped[list["Creative"]] = relationship("Creative", back_populates="template")
