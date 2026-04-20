from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import DiseaseDetectionResponse
from app.services.detection_service import DiseaseDetectionService

router = APIRouter()
detection_service = DiseaseDetectionService()

@router.post("/predict", response_model=DiseaseDetectionResponse)
async def predict_disease(file: UploadFile = File(...)):
    """
    Predict crop disease from leaf image
    
    Parameters:
    - file: Image file (JPG, PNG) of plant leaf
    """
    try:
        result = detection_service.detect(file)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def health_check():
    """Health check endpoint"""
    return {
        "message": "Disease Detection Service is running",
        "status": "ok"
    }

@router.get("/classes")
async def get_classes():
    """Get list of all supported disease classes"""
    from app.models.disease_model import DISEASE_CLASSES
    return {
        "total_classes": len(DISEASE_CLASSES),
        "classes": DISEASE_CLASSES
    }
