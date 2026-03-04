from fastapi import APIRouter
from app.api.routes import images, templates, creatives, tags, admin

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(images.router)
api_router.include_router(templates.router)
api_router.include_router(creatives.router)
api_router.include_router(tags.router)
api_router.include_router(admin.router)
