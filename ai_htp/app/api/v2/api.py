from fastapi import APIRouter
from app.api.v2.endpoints import yolo

router = APIRouter()

router.include_router(yolo.router, prefix="/yolo", tags=["HTP Analysis"])
