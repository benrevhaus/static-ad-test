from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.models.template import Template
from app.schemas.template import TemplateCreate, TemplateResponse, TemplateListResponse

router = APIRouter(prefix="/templates", tags=["templates"])

SEED_TEMPLATES = [
    {"name": "Banner Classic", "category": "seasonal", "width": 1500, "height": 500,
     "layout_config": {"style": "classic", "image_position": "left", "text_position": "right"},
     "thumbnail_url": "https://placehold.co/300x100/e8e0d5/4A7C59?text=Classic"},
    {"name": "Product Hero", "category": "product-focused", "width": 1500, "height": 500,
     "layout_config": {"style": "hero", "image_position": "center", "text_position": "overlay"},
     "thumbnail_url": "https://placehold.co/300x100/d4c5a9/4A7C59?text=Product+Hero"},
    {"name": "Promo Strip", "category": "promo", "width": 1500, "height": 500,
     "layout_config": {"style": "promo", "image_position": "right", "text_position": "left"},
     "thumbnail_url": "https://placehold.co/300x100/c8b99a/4A7C59?text=Promo"},
    {"name": "Wellness Calm", "category": "seasonal", "width": 1500, "height": 500,
     "layout_config": {"style": "minimal", "image_position": "background", "text_position": "center"},
     "thumbnail_url": "https://placehold.co/300x100/b8d4be/4A7C59?text=Wellness"},
    {"name": "Square Story", "category": "social", "width": 1080, "height": 1080,
     "layout_config": {"style": "story", "image_position": "top", "text_position": "bottom"},
     "thumbnail_url": "https://placehold.co/200x200/e8e0d5/4A7C59?text=Square"},
    {"name": "Leaderboard Wide", "category": "promo", "width": 728, "height": 90,
     "layout_config": {"style": "leaderboard", "image_position": "left", "text_position": "right"},
     "thumbnail_url": "https://placehold.co/300x38/d4c5a9/4A7C59?text=Leaderboard"},
]


@router.get("", response_model=TemplateListResponse)
async def list_templates(
    category: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Template).where(Template.is_active == True)
    if category:
        query = query.where(Template.category == category)
    result = await db.execute(query)
    templates = result.scalars().all()

    if not templates:
        # Auto-seed default templates on first run
        seeded = []
        for t in SEED_TEMPLATES:
            tmpl = Template(**t)
            db.add(tmpl)
            seeded.append(tmpl)
        await db.flush()
        templates = seeded

    return {"templates": templates, "total": len(templates)}


@router.post("", response_model=TemplateResponse, status_code=201)
async def create_template(payload: TemplateCreate, db: AsyncSession = Depends(get_db)):
    template = Template(**payload.model_dump())
    db.add(template)
    await db.flush()
    return template


@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(template_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Template).where(Template.id == template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@router.delete("/{template_id}", status_code=204)
async def delete_template(template_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Template).where(Template.id == template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    template.is_active = False
