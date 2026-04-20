"""
Simple conversion script without TensorFlow import
Just checks if Model.onnx needs to be created
"""
import os
import shutil

def check_and_copy():
    """Check if files exist"""
    
    print("=" * 60)
    print("Model Check")
    print("=" * 60)
    
    if os.path.exists('Model.hdf5'):
        print("✓ Found Model.hdf5")
        print(f"  Size: {os.path.getsize('Model.hdf5') / (1024*1024):.2f} MB")
    else:
        print("✗ Model.hdf5 not found")
        return False
    
    if os.path.exists('Model.onnx'):
        print("✓ Found Model.onnx - conversion already done!")
        return True
    
    print("\n✗ Model.onnx not found")
    print("\nOptions to create Model.onnx:")
    print("1. Use Google Colab (has TensorFlow pre-installed)")
    print("   - Upload Model.hdf5")
    print("   - Run conversion there")
    print("   - Download Model.onnx")
    print("\n2. Install Microsoft C++ Redistributable x86")
    print("   https://support.microsoft.com/help/2977003/")
    print("\n3. Use online converter (search: hdf5 to onnx converter)")
    
    return False

if __name__ == "__main__":
    check_and_copy()
