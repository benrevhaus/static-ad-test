from sqlalchemy import String, Integer, JSON, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, UTC
from app.core.database import Base


class GeneratedImage(Base):
    __tablename__ = "generated_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    # User structured inputs
    header_theme: Mapped[str] = mapped_column(String(500), nullable=True)
    product_category: Mapped[str] = mapped_column(String(200), nullable=True)
    mood: Mapped[str] = mapped_column(String(100), nullable=True)
    subject_description: Mapped[str] = mapped_column(Text, nullable=True)
    background_imagery: Mapped[str] = mapped_column(Text, nullable=True)
    dominant_colors: Mapped[str] = mapped_column(String(300), nullable=True)
    additional_notes: Mapped[str] = mapped_column(Text, nullable=True)
    # Prompt pipeline
    filled_master_prompt: Mapped[str] = mapped_column(Text, nullable=True)
    claude_refined_prompt: Mapped[str] = mapped_column(Text, nullable=True)
    # Result
    canva_image_url: Mapped[str] = mapped_column(String(1000), nullable=True)
    canva_job_id: Mapped[str] = mapped_column(String(500), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending")
    error_message: Mapped[str] = mapped_column(Text, nullable=True)
    metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(UTC))

    creatives: Mapped[list["Creative"]] = relationship("Creative", back_populates="generated_image")
