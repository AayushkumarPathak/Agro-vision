from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pickle
import os

# Initialize FastAPI app
app = FastAPI(title="Crop Recommendation Service", version="1.0.0")

# Add CORS middleware to allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for input validation
class CropInput(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float

    class Config:
        example = {
            "N": 90,
            "P": 42,
            "K": 43,
            "temperature": 20.87,
            "humidity": 82.00,
            "ph": 6.5,
            "rainfall": 202.9
        }

# Load models on startup
def load_models():
    """Load pre-trained model and scalers from pickle files"""
    try:
        model = pickle.load(open('model.pkl', 'rb'))
        sc = pickle.load(open('standscaler.pkl', 'rb'))
        ms = pickle.load(open('minmaxscaler.pkl', 'rb'))
        return model, sc, ms
    except FileNotFoundError as e:
        print(f"Error loading model files: {e}")
        return None, None, None

# Global model variables
MODEL = None
SC = None
MS = None

@app.on_event("startup")
async def startup_event():
    """Load models when the app starts"""
    global MODEL, SC, MS
    MODEL, SC, MS = load_models()
    if MODEL is None:
        print("Warning: Models could not be loaded. Predictions will fail.")

# Crop dictionary mapping (from legacy Flask app)
CROP_DICT = {
    1: "Rice", 2: "Maize", 3: "Jute", 4: "Cotton", 5: "Coconut", 
    6: "Papaya", 7: "Orange", 8: "Apple", 9: "Muskmelon", 10: "Watermelon", 
    11: "Grapes", 12: "Mango", 13: "Banana", 14: "Pomegranate", 15: "Lentil", 
    16: "Blackgram", 17: "Mungbean", 18: "Mothbeans", 19: "Pigeonpeas", 
    20: "Kidneybeans", 21: "Chickpea", 22: "Coffee"
}

@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {"message": "Crop Recommendation Service is running"}

@app.post("/recommend", tags=["Prediction"])
async def recommend(crop_input: CropInput):
    """
    Predict the best crop to cultivate based on soil and climate parameters.
    
    Parameters:
    - N: Nitrogen content (float)
    - P: Phosphorus content (float)
    - K: Potassium content (float)
    - temperature: Temperature in Celsius (float)
    - humidity: Humidity percentage (float)
    - ph: Soil pH level (float)
    - rainfall: Rainfall in mm (float)
    
    Returns:
    - JSON with recommended_crop field
    """
    
    if MODEL is None or SC is None or MS is None:
        return {
            "error": "Models not loaded",
            "recommended_crop": None
        }
    
    try:
        # Prepare feature list from input
        feature_list = [
            crop_input.N,
            crop_input.P,
            crop_input.K,
            crop_input.temperature,
            crop_input.humidity,
            crop_input.ph,
            crop_input.rainfall
        ]
        
        # Reshape for model prediction
        single_pred = np.array(feature_list).reshape(1, -1)
        
        # Apply scalers (same order as legacy app)
        scaled_features = MS.transform(single_pred)
        final_features = SC.transform(scaled_features)
        
        # Make prediction
        prediction = MODEL.predict(final_features)
        
        # Map prediction to crop name
        if prediction[0] in CROP_DICT:
            crop = CROP_DICT[prediction[0]]
            print(f"Predicted crop: {crop}")
        else:
            crop = "Unknown"
        
        return {
            "recommended_crop": crop,
            "prediction_index": int(prediction[0])
        }
        
    except Exception as e:
        return {
            "error": str(e),
            "recommended_crop": None
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
