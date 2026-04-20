import numpy as np
from PIL import Image
import io
from app.models.disease_model import DiseaseDetectionModel, DISEASE_CLASSES

class DiseaseDetectionService:
    """Service for disease detection"""
    
    def __init__(self):
        self.model = DiseaseDetectionModel()
        
    def process_image(self, img_file):
        """
        Process and preprocess image
        
        Args:
            img_file: uploaded file
            
        Returns:
            preprocessed image array
        """
        try:
            # Read image
            img_bytes = img_file.file.read()
            img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
            
            # Resize to 224x224
            img = img.resize((224, 224))
            
            # Convert to array
            x = np.array(img, dtype=np.float32)
            
            # Normalize
            x = x / 255.0
            
            # Add batch dimension
            x = np.expand_dims(x, axis=0)
            
            return x
        except Exception as e:
            raise Exception(f"Error processing image: {str(e)}")
    
    def detect(self, img_file):
        """
        Detect disease from leaf image
        
        Args:
            img_file: uploaded image file
            
        Returns:
            dict with predicted_crop, disease, confidence
        """
        try:
            # Process image
            processed_image = self.process_image(img_file)
            
            # Make prediction
            predictions = self.model.predict(processed_image)
            
            # Get prediction
            pred_array = predictions.flatten()
            
            # Find class with highest confidence
            class_index = int(np.argmax(pred_array))
            confidence = float(pred_array[class_index])
            
            # Get class name
            if class_index < len(DISEASE_CLASSES):
                class_name = DISEASE_CLASSES[class_index]
                
                # Split to get crop and disease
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
            raise Exception(f"Error in detection: {str(e)}")
