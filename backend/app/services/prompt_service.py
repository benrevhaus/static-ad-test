"""
Prompt Pipeline:
  User Inputs → Fill Master Prompt → Claude transforms → Canva API → Return Image
"""
import anthropic
from tenacity import retry, stop_after_attempt, wait_exponential
from app.core.config import settings

DEFAULT_MASTER_TEMPLATE = """\
You are a creative director for a luxury essential oils and wellness brand.
Your task is to refine the following inputs into a highly detailed, \
Canva-ready image generation prompt.

Campaign Theme / Header: {header_theme}
Product Category: {product_category}
Mood: {mood}
Subject Description: {subject_description}
Background Imagery: {background_imagery}
Dominant Colors: {dominant_colors}
Additional Notes: {additional_notes}

Output ONLY the refined image prompt — no commentary, no explanation.
The prompt must be:
- Photorealistic, high-resolution
- Wellness and luxury-focused
- Suitable for a banner advertisement
- Descriptive of lighting, texture, composition, and color palette
- Ready to send directly to an image generation API
"""


def fill_master_prompt(template: str, inputs: dict) -> str:
    """Fill the master prompt template with user inputs."""
    return template.format(
        header_theme=inputs.get("header_theme", ""),
        product_category=inputs.get("product_category", ""),
        mood=inputs.get("mood", ""),
        subject_description=inputs.get("subject_description", ""),
        background_imagery=inputs.get("background_imagery", ""),
        dominant_colors=inputs.get("dominant_colors", ""),
        additional_notes=inputs.get("additional_notes", ""),
    )


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
async def refine_prompt_with_claude(filled_prompt: str) -> str:
    """Send filled master prompt to Claude for refinement into a Canva-ready image prompt."""
    if not settings.ANTHROPIC_API_KEY:
        # Demo fallback: return a structured prompt without calling API
        return (
            "A serene, photorealistic wellness scene featuring essential oil bottles "
            "on a marble surface, surrounded by eucalyptus and lavender sprigs. "
            "Soft diffused morning light, warm cream and sage green tones, "
            "luxurious spa atmosphere. High-resolution banner composition, "
            "cinematic depth of field."
        )
    client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    message = await client.messages.create(
        model="claude-opus-4-6",
        max_tokens=512,
        messages=[{"role": "user", "content": filled_prompt}],
    )
    return message.content[0].text.strip()
