from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, not_, exists
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.creative import Creative
from app.models.tag import Tag, creative_tags
from app.models.template import Template
from app.models.variation import Variation
from app.schemas.creative import (
    CreativeCreate, CreativeUpdate, CreativeResponse,
    CreativeListResponse, BulkDeleteRequest,
)
from app.schemas.variation import VariationResponse
from app.services.canva_service import export_design_as_image, export_design_as_pdf

router = APIRouter(prefix="/creatives", tags=["creatives"])


def _creative_query():
    return select(Creative).options(selectinload(Creative.tags))


@router.get("", response_model=CreativeListResponse)
async def list_creatives(
    tag_id: int | None = Query(None),
    untagged: bool = Query(False),
    is_favorite: bool | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = _creative_query().order_by(Creative.created_at.desc())

    if tag_id is not None:
        query = query.join(creative_tags).where(creative_tags.c.tag_id == tag_id)
    elif untagged:
        subq = select(creative_tags.c.creative_id).where(
            creative_tags.c.creative_id == Creative.id
        )
        query = query.where(~exists(subq))

    if is_favorite is not None:
        query = query.where(Creative.is_favorite == is_favorite)

    result = await db.execute(query)
    creatives = result.scalars().all()
    return {"creatives": creatives, "total": len(creatives)}


@router.post("", response_model=CreativeResponse, status_code=201)
async def create_creative(payload: CreativeCreate, db: AsyncSession = Depends(get_db)):
    generate_variations = payload.generate_variations
    data = payload.model_dump(exclude={"generate_variations"})
    creative = Creative(**data)
    db.add(creative)
    await db.flush()

    if generate_variations:
        # Generate variations across other templates
        result = await db.execute(
            select(Template).where(Template.is_active == True, Template.id != creative.template_id)
        )
        other_templates = result.scalars().all()
        for tmpl in other_templates[:4]:  # Cap at 4 variations
            variation = Variation(
                parent_creative_id=creative.id,
                template_id=tmpl.id,
                variation_type="template",
                preview_url=tmpl.thumbnail_url or f"https://placehold.co/{tmpl.width}x{tmpl.height}/e8e0d5/4A7C59?text=Variation",
            )
            db.add(variation)

    await db.flush()
    await db.refresh(creative, ["tags", "variations"])
    return creative


@router.get("/{creative_id}", response_model=CreativeResponse)
async def get_creative(creative_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_creative_query().where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    return creative


@router.patch("/{creative_id}", response_model=CreativeResponse)
async def update_creative(creative_id: int, payload: CreativeUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_creative_query().where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(creative, k, v)
    await db.flush()
    return creative


@router.delete("/{creative_id}", status_code=204)
async def delete_creative(creative_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Creative).where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    await db.delete(creative)


@router.post("/bulk-delete", response_model=dict)
async def bulk_delete(payload: BulkDeleteRequest, db: AsyncSession = Depends(get_db)):
    """Bulk delete by IDs, tag, or all untagged creatives."""
    deleted = 0

    if payload.creative_ids:
        result = await db.execute(select(Creative).where(Creative.id.in_(payload.creative_ids)))
        for c in result.scalars().all():
            await db.delete(c)
            deleted += 1

    elif payload.untagged_only:
        subq = select(creative_tags.c.creative_id)
        result = await db.execute(select(Creative).where(Creative.id.not_in(subq)))
        for c in result.scalars().all():
            await db.delete(c)
            deleted += 1

    elif payload.tag_id is not None:
        result = await db.execute(
            select(Creative).join(creative_tags).where(creative_tags.c.tag_id == payload.tag_id)
        )
        for c in result.scalars().all():
            await db.delete(c)
            deleted += 1

    return {"deleted": deleted}


@router.post("/{creative_id}/tags/{tag_id}", response_model=CreativeResponse)
async def add_tag_to_creative(creative_id: int, tag_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_creative_query().where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    tag_result = await db.execute(select(Tag).where(Tag.id == tag_id))
    tag = tag_result.scalar_one_or_none()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    if tag not in creative.tags:
        creative.tags.append(tag)
    await db.flush()
    return creative


@router.delete("/{creative_id}/tags/{tag_id}", response_model=CreativeResponse)
async def remove_tag_from_creative(creative_id: int, tag_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_creative_query().where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    creative.tags = [t for t in creative.tags if t.id != tag_id]
    await db.flush()
    return creative


@router.get("/{creative_id}/variations", response_model=list[VariationResponse])
async def get_variations(creative_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Variation).where(Variation.parent_creative_id == creative_id))
    return result.scalars().all()


@router.post("/{creative_id}/export/image")
async def export_image(creative_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Creative).where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    url = await export_design_as_image({"headline": creative.headline, "width": creative.width, "height": creative.height})
    creative.export_url_image = url
    return {"export_url": url}


@router.post("/{creative_id}/export/pdf")
async def export_pdf(creative_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Creative).where(Creative.id == creative_id))
    creative = result.scalar_one_or_none()
    if not creative:
        raise HTTPException(status_code=404, detail="Creative not found")
    url = await export_design_as_pdf({"headline": creative.headline, "width": creative.width, "height": creative.height})
    creative.export_url_pdf = url
    return {"export_url": url}
