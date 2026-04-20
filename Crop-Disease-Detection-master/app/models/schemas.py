from pydantic import BaseModel
from typing import Optional

class DiseaseDetectionResponse(BaseModel):
    """Response model for disease detection"""
    predicted_crop: str
    disease: str
    confidence: float
    class_index: int
