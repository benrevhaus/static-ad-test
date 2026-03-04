from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.prompt_config import PromptConfig
from app.schemas.prompt_config import PromptConfigCreate, PromptConfigUpdate, PromptConfigResponse
from app.services.prompt_service import DEFAULT_MASTER_TEMPLATE

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/prompt-configs", response_model=list[PromptConfigResponse])
async def list_prompt_configs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PromptConfig).order_by(PromptConfig.id.desc()))
    configs = result.scalars().all()
    if not configs:
        # Auto-seed default config
        default = PromptConfig(
            name="Default Master Prompt",
            master_prompt_template=DEFAULT_MASTER_TEMPLATE,
            description="The default wellness brand image generation prompt template.",
            is_active=True,
            version=1,
        )
        db.add(default)
        await db.flush()
        await db.refresh(default)
        configs = [default]
    return configs


@router.post("/prompt-configs", response_model=PromptConfigResponse, status_code=201)
async def create_prompt_config(payload: PromptConfigCreate, db: AsyncSession = Depends(get_db)):
    config = PromptConfig(**payload.model_dump(), version=1)
    db.add(config)
    await db.flush()
    return config


@router.get("/prompt-configs/{config_id}", response_model=PromptConfigResponse)
async def get_prompt_config(config_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PromptConfig).where(PromptConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise HTTPException(status_code=404, detail="Prompt config not found")
    return config


@router.patch("/prompt-configs/{config_id}", response_model=PromptConfigResponse)
async def update_prompt_config(config_id: int, payload: PromptConfigUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PromptConfig).where(PromptConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise HTTPException(status_code=404, detail="Prompt config not found")
    updates = payload.model_dump(exclude_none=True)
    if updates:
        config.version += 1
    for k, v in updates.items():
        setattr(config, k, v)
    await db.flush()
    return config


@router.post("/templates/ingest", tags=["admin"])
async def ingest_templates(templates: list[dict], db: AsyncSession = Depends(get_db)):
    """
    Template ingestion endpoint for external systems.
    Accepts a list of template definitions and upserts them.
    """
    from app.models.template import Template
    from sqlalchemy import select as sa_select
    ingested = 0
    for t in templates:
        existing = await db.execute(sa_select(Template).where(Template.name == t.get("name", "")))
        tmpl = existing.scalar_one_or_none()
        if tmpl:
            for k, v in t.items():
                if hasattr(tmpl, k):
                    setattr(tmpl, k, v)
        else:
            tmpl = Template(
                name=t.get("name", "Unnamed"),
                category=t.get("category", "general"),
                width=t.get("width", 1500),
                height=t.get("height", 500),
                thumbnail_url=t.get("thumbnail_url"),
                layout_config=t.get("layout_config", {}),
                source=t.get("source", "ingested"),
            )
            db.add(tmpl)
        ingested += 1
    await db.flush()
    return {"ingested": ingested}
