"""
Canva API integration layer.
Handles image generation via Canva's API with retry and fallback logic.
"""
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential
from app.core.config import settings

PLACEHOLDER_IMAGE = "https://placehold.co/1500x500/e8e0d5/4A7C59?text=Ad+Preview"


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=8))
async def generate_image_via_canva(refined_prompt: str, width: int = 1500, height: int = 500) -> dict:
    """
    Send refined prompt to Canva API to generate an image.
    Returns dict with image_url and job_id.
    Falls back to a placeholder if API is not configured.
    """
    if not settings.CANVA_API_TOKEN:
        return {
            "image_url": _build_placeholder(refined_prompt, width, height),
            "job_id": "demo-placeholder",
            "status": "demo",
        }

    headers = {
        "Authorization": f"Bearer {settings.CANVA_API_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "prompt": refined_prompt,
        "width": width,
        "height": height,
    }
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            f"{settings.CANVA_API_BASE}/ai-content/generate/image",
            json=payload,
            headers=headers,
        )
        resp.raise_for_status()
        data = resp.json()
        return {
            "image_url": data.get("image_url") or data.get("url", ""),
            "job_id": data.get("job_id", ""),
            "status": "complete",
        }


def _build_placeholder(prompt: str, width: int, height: int) -> str:
    """Generate a descriptive placeholder image URL for demo mode."""
    text = "Demo+Image+Preview"
    return f"https://placehold.co/{width}x{height}/d4c5a9/4A7C59?text={text}"


async def export_design_as_image(creative_data: dict) -> str:
    """Export a creative as a PNG image. Returns image URL."""
    if not settings.CANVA_API_TOKEN:
        w = creative_data.get("width", 1500)
        h = creative_data.get("height", 500)
        headline = (creative_data.get("headline") or "Ad")[:20].replace(" ", "+")
        return f"https://placehold.co/{w}x{h}/d4c5a9/4A7C59?text={headline}"
    # Real Canva export would go here
    return ""


async def export_design_as_pdf(creative_data: dict) -> str:
    """Export a creative as a PDF. Returns PDF URL."""
    if not settings.CANVA_API_TOKEN:
        return ""
    # Real Canva PDF export would go here
    return ""
