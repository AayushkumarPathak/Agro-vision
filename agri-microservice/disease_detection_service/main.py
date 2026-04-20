from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from PIL import Image
import io
import tensorflow as tf
import os

# Initialize FastAPI app
app = FastAPI(title="Crop Disease Detection Service", version="1.0.0")

# Add CORS middleware to allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Disease classes - 38 classes from the AlexNet model
DISEASE_CLASSES = [
    'Apple___Apple_scab',
    'Apple___Black_rot',
    'Apple___Cedar_apple_rust',
    'Apple___healthy',
    'Blueberry___healthy',
    'Cherry_(including_sour)___Powdery_mildew',
    'Cherry_(including_sour)___healthy',
    'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
    'Corn_(maize)___Common_rust_',
    'Corn_(maize)___Northern_Leaf_Blight',
    'Corn_(maize)___healthy',
    'Grape___Black_rot',
    'Grape___Esca_(Black_Measles)',
    'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
    'Grape___healthy',
    'Orange___Haunglongbing_(Citrus_greening)',
    'Peach___Bacterial_spot',
    'Peach___healthy',
    'Pepper,_bell___Bacterial_spot',
    'Pepper,_bell___healthy',
    'Potato___Early_blight',
    'Potato___Late_blight',
    'Potato___healthy',
    'Raspberry___healthy',
    'Soybean___healthy',
    'Squash___Powdery_mildew',
    'Strawberry___Leaf_scorch',
    'Strawberry___healthy',
    'Tomato___Bacterial_spot',
    'Tomato___Early_blight',
    'Tomato___Late_blight',
    'Tomato___Leaf_Mold',
    'Tomato___Septoria_leaf_spot',
    'Tomato___Spider_mites Two-spotted_spider_mite',
    'Tomato___Target_Spot',
    'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    'Tomato___Tomato_mosaic_virus',
    'Tomato___healthy'
]

# Response model
class DiseaseDetectionResponse(BaseModel):
    predicted_crop: str
    disease: str
    confidence: float
    class_index: int

# Global model variable
MODEL = None

@app.on_event("startup")
async def startup_event():
    """Load the model when the app starts"""
    global MODEL
    try:
        # Load HDF5 model
        MODEL = tf.keras.models.load_model('Model.hdf5')
        print("✓ Model loaded successfully (.hdf5)")
    except FileNotFoundError:
        print("✗ Error: Model.hdf5 not found in current directory")
        MODEL = None
    except Exception as e:
        print(f"✗ Error loading model: {e}")
        MODEL = None

def preprocess_image(img_file: UploadFile) -> np.ndarray:
    """
    Preprocess the uploaded image for model prediction.
    - Resize to 224x224 (AlexNet requirement)
    - Convert to numpy array
    - Normalize to [0, 1]
    """
    try:
        # Read image from UploadFile
        img_bytes = img_file.file.read()
        img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        
        # Resize to 224x224
        img = img.resize((224, 224))
        
        # Convert to numpy array
        x = np.array(img, dtype=np.float32)
        
        # Normalize: divide by 255
        x = x / 255.0
        
        # Add batch dimension
        x = np.expand_dims(x, axis=0)
        
        return x
    except Exception as e:
        print(f"Error preprocessing image: {e}")
        return None

@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {
        "message": "Crop Disease Detection Service is running",
        "model_loaded": MODEL is not None,
        "total_classes": len(DISEASE_CLASSES)
    }

@app.post("/predict", response_model=DiseaseDetectionResponse, tags=["Prediction"])
async def predict(file: UploadFile = File(...)):
    """
    Predict crop disease from a leaf image.
    
    Parameters:
    - file: Image file (JPG, PNG) of a plant leaf
    
    Returns:
    - JSON with predicted_crop, disease, confidence, and class_index
    """
    
    if MODEL is None:
        return {
            "error": "Model not loaded",
            "predicted_crop": None,
            "disease": None,
            "confidence": 0.0,
            "class_index": -1
        }
    
    try:
        # Preprocess the image
        processed_image = preprocess_image(file)
        
        if processed_image is None:
            return {
                "error": "Failed to process image",
                "predicted_crop": None,
                "disease": None,
                "confidence": 0.0,
                "class_index": -1
            }
        
        # Make prediction
        predictions = MODEL.predict(processed_image)
        
        # Get the prediction array
        pred_array = predictions[0].flatten()
        
        # Find the class with highest confidence
        class_index = int(np.argmax(pred_array))
        confidence = float(pred_array[class_index])
        
        # Get class name
        if class_index < len(DISEASE_CLASSES):
            class_name = DISEASE_CLASSES[class_index]
            
            # Split class name by '___' to get crop and disease
            parts = class_name.split('___')
            predicted_crop = parts[0]
            disease = parts[1].title().replace('_', ' ')
        else:
            predicted_crop = "Unknown"
            disease = "Unknown"
        
        return {
            "predicted_crop": predicted_crop,
            "disease": disease,
            "confidence": confidence,
            "class_index": class_index
        }
    
    except Exception as e:
        print(f"Error during prediction: {e}")
        return {
            "error": str(e),
            "predicted_crop": None,
            "disease": None,
            "confidence": 0.0,
            "class_index": -1
        }

@app.get("/classes", tags=["Info"])
async def get_classes():
    """Get the list of all supported disease classes"""
    return {
        "total_classes": len(DISEASE_CLASSES),
        "classes": DISEASE_CLASSES
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
