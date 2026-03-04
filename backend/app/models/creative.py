from sqlalchemy import String, Integer, JSON, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, UTC
from app.core.database import Base
from app.models.tag import creative_tags


class Creative(Base):
    __tablename__ = "creatives"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    template_id: Mapped[int] = mapped_column(Integer, ForeignKey("templates.id"), nullable=True)
    generated_image_id: Mapped[int] = mapped_column(Integer, ForeignKey("generated_images.id"), nullable=True)
    # Content fields
    headline: Mapped[str] = mapped_column(String(50), nullable=True)
    body_text: Mapped[str] = mapped_column(String(150), nullable=True)
    discount: Mapped[str] = mapped_column(String(50), nullable=True)
    discount_code: Mapped[str] = mapped_column(String(100), nullable=True)
    cta_text: Mapped[str] = mapped_column(String(100), nullable=True)
    cta_url: Mapped[str] = mapped_column(String(500), nullable=True)
    brand_footer: Mapped[str] = mapped_column(String(200), nullable=True)
    # Styling
    color_palette: Mapped[str] = mapped_column(String(100), default="brand_default")
    custom_colors: Mapped[dict] = mapped_column(JSON, default=dict)
    font_preset: Mapped[str] = mapped_column(String(100), default="elegant")
    # Dimensions
    width: Mapped[int] = mapped_column(Integer, default=1500)
    height: Mapped[int] = mapped_column(Integer, default=500)
    # Export
    export_url_image: Mapped[str] = mapped_column(String(1000), nullable=True)
    export_url_pdf: Mapped[str] = mapped_column(String(1000), nullable=True)
    # Meta
    is_favorite: Mapped[bool] = mapped_column(Boolean, default=False)
    saved_prompt_config: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(UTC))

    template: Mapped["Template"] = relationship("Template", back_populates="creatives")
    generated_image: Mapped["GeneratedImage"] = relationship("GeneratedImage", back_populates="creatives")
    tags: Mapped[list["Tag"]] = relationship("Tag", secondary=creative_tags, back_populates="creatives")
    variations: Mapped[list["Variation"]] = relationship("Variation", back_populates="parent_creative", cascade="all, delete-orphan")
