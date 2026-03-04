from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.generated_image import GeneratedImage
from app.models.prompt_config import PromptConfig
from app.schemas.image import ImageGenerateRequest, ImageGenerateResponse, ImageStatusResponse
from app.services.prompt_service import fill_master_prompt, refine_prompt_with_claude, DEFAULT_MASTER_TEMPLATE
from app.services.canva_service import generate_image_via_canva

router = APIRouter(prefix="/images", tags=["images"])


@router.post("/generate", response_model=ImageGenerateResponse)
async def generate_image(request: ImageGenerateRequest, db: AsyncSession = Depends(get_db)):
    """
    Full pipeline: User Inputs → Fill Master Prompt → Claude → Canva API → Return Image
    """
    # 1. Load active prompt config
    master_template = DEFAULT_MASTER_TEMPLATE
    if request.prompt_config_id:
        result = await db.execute(select(PromptConfig).where(PromptConfig.id == request.prompt_config_id))
        config = result.scalar_one_or_none()
        if config:
            master_template = config.master_prompt_template
    else:
        result = await db.execute(select(PromptConfig).where(PromptConfig.is_active == True).order_by(PromptConfig.id.desc()))
        config = result.scalar_one_or_none()
        if config:
            master_template = config.master_prompt_template

    # 2. Fill master prompt with user inputs
    inputs = request.model_dump(exclude={"width", "height", "prompt_config_id"})
    filled_prompt = fill_master_prompt(master_template, inputs)

    # 3. Create DB record with pending status
    image_record = GeneratedImage(
        header_theme=request.header_theme,
        product_category=request.product_category,
        mood=request.mood,
        subject_description=request.subject_description,
        background_imagery=request.background_imagery,
        dominant_colors=request.dominant_colors,
        additional_notes=request.additional_notes,
        filled_master_prompt=filled_prompt,
        status="processing",
    )
    db.add(image_record)
    await db.flush()

    try:
        # 4. Claude refines prompt
        refined_prompt = await refine_prompt_with_claude(filled_prompt)
        image_record.claude_refined_prompt = refined_prompt

        # 5. Canva generates image
        canva_result = await generate_image_via_canva(refined_prompt, request.width, request.height)
        image_record.canva_image_url = canva_result["image_url"]
        image_record.canva_job_id = canva_result["job_id"]
        image_record.status = "complete"

    except Exception as e:
        image_record.status = "error"
        image_record.error_message = str(e)
        await db.flush()
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")

    await db.flush()
    return image_record


@router.get("/{image_id}", response_model=ImageGenerateResponse)
async def get_image(image_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(GeneratedImage).where(GeneratedImage.id == image_id))
    image = result.scalar_one_or_none()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    return image
