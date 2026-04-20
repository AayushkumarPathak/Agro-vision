"""
Convert Keras HDF5 model to ONNX format
"""
import os
import sys

def convert_hdf5_to_onnx(hdf5_path, onnx_path):
    """
    Convert HDF5 (Keras) model to ONNX format
    """
    try:
        # Import required libraries
        import tensorflow as tf
        import tf2onnx
        import onnx
        
        print(f"Loading HDF5 model from: {hdf5_path}")
        
        # Load the Keras model
        model = tf.keras.models.load_model(hdf5_path)
        
        print(f"Model loaded successfully!")
        print(f"Model inputs: {model.inputs}")
        print(f"Model outputs: {model.outputs}")
        
        # Convert to ONNX
        print(f"\nConverting to ONNX format...")
        
        spec = (tf.TensorSpec((None, 224, 224, 3), tf.float32, name="input"),)
        output_path = onnx_path.replace('.onnx', '')
        
        model_proto, _ = tf2onnx.convert.from_keras(model, input_signature=spec, output_path=output_path + '.onnx')
        
        print(f"✓ Conversion successful!")
        print(f"✓ ONNX model saved to: {output_path}.onnx")
        
        # Verify the ONNX model
        onnx_model = onnx.load(output_path + '.onnx')
        onnx.checker.check_model(onnx_model)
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
    
    # Check if HDF5 file exists
    if not os.path.exists(hdf5_file):
        print(f"✗ Error: {hdf5_file} not found in current directory!")
        sys.exit(1)
    
    print("=" * 60)
    print("HDF5 to ONNX Conversion")
    print("=" * 60)
    print()
    
    success = convert_hdf5_to_onnx(hdf5_file, onnx_file)
    
    if success:
        print("\n" + "=" * 60)
        print("Conversion completed successfully!")
        print(f"You can now use {onnx_file} with the FastAPI service")
        print("=" * 60)
        sys.exit(0)
    else:
        print("\n" + "=" * 60)
        print("Conversion failed!")
        print("=" * 60)
        sys.exit(1)
