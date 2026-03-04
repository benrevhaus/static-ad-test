from sqlalchemy import String, Integer, JSON, DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, UTC
from app.core.database import Base


class Variation(Base):
    __tablename__ = "variations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    parent_creative_id: Mapped[int] = mapped_column(Integer, ForeignKey("creatives.id", ondelete="CASCADE"), nullable=False)
    template_id: Mapped[int] = mapped_column(Integer, ForeignKey("templates.id"), nullable=True)
    generated_image_id: Mapped[int] = mapped_column(Integer, ForeignKey("generated_images.id"), nullable=True)
    variation_type: Mapped[str] = mapped_column(String(50), default="template")
    preview_url: Mapped[str] = mapped_column(String(1000), nullable=True)
    export_url_image: Mapped[str] = mapped_column(String(1000), nullable=True)
    metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(UTC))

    parent_creative: Mapped["Creative"] = relationship("Creative", back_populates="variations")
