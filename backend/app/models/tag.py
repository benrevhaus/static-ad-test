from sqlalchemy import String, Integer, DateTime, Table, ForeignKey, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, UTC
from app.core.database import Base

creative_tags = Table(
    "creative_tags",
    Base.metadata,
    Column("creative_id", Integer, ForeignKey("creatives.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True, index=True)
    color: Mapped[str] = mapped_column(String(20), default="#4A7C59")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(UTC))

    creatives: Mapped[list["Creative"]] = relationship(
        "Creative", secondary=creative_tags, back_populates="tags"
    )
