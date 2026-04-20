"""
Convert Keras HDF5 model to ONNX using keras2onnx
Alternative method if tf2onnx fails
"""
import os
import sys

def convert_with_keras2onnx(hdf5_path, onnx_path):
    """
    Convert HDF5 (Keras) model to ONNX using keras2onnx
    """
    try:
        import keras2onnx
        import onnx
        from tensorflow.keras.models import load_model
        
        print(f"Loading HDF5 model from: {hdf5_path}")
        
        # Load the Keras model
        model = load_model(hdf5_path)
        
        print(f"Model loaded successfully!")
        print(f"Converting to ONNX format...")
        
        # Convert to ONNX
        onnx_model = keras2onnx.convert_keras(model, model.name)
        
        # Save ONNX model
        keras2onnx.save_model(onnx_model, onnx_path)
        
        print(f"✓ Conversion successful!")
        print(f"✓ ONNX model saved to: {onnx_path}")
        
        # Verify
        onnx_loaded = onnx.load(onnx_path)
        onnx.checker.check_model(onnx_loaded)
        print(f"✓ ONNX model validation passed!")
        
        return True
        
    except Exception as e:
        print(f"✗ Error during conversion: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    hdf5_file = "Model.hdf5"
    onnx_file = "Model.onnx"
    
    if not os.path.exists(hdf5_file):
        print(f"✗ Error: {hdf5_file} not found!")
        sys.exit(1)
    
    print("=" * 60)
    print("HDF5 to ONNX Conversion (keras2onnx)")
    print("=" * 60)
    print()
    
    success = convert_with_keras2onnx(hdf5_file, onnx_file)
    
    if success:
        print("\n" + "=" * 60)
        print("Conversion completed successfully!")
        print("=" * 60)
        sys.exit(0)
    else:
        print("\n" + "=" * 60)
        print("Conversion failed!")
        print("=" * 60)
        sys.exit(1)
