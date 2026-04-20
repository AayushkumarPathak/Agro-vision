import requests
import json
import os
from pathlib import Path

# API endpoint
BASE_URL = "http://localhost:8002"

def test_health():
    """Test the health check endpoint"""
    url = f"{BASE_URL}/"
    
    print(f"Testing health check at {url}")
    
    try:
        response = requests.get(url)
        response.raise_for_status()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}\n")
        return True
        
    except requests.exceptions.ConnectionError:
        print("✗ Error: Could not connect to the server.\n")
        return False
    except requests.exceptions.RequestException as e:
        print(f"✗ Error: {e}\n")
        return False

def test_predict(image_path):
    """Test the /predict endpoint with an image file"""
    
    # Check if file exists
    if not os.path.exists(image_path):
        print(f"✗ Error: Image file not found at {image_path}")
        return False
    
    url = f"{BASE_URL}/predict"
    
    print(f"Testing prediction endpoint at {url}")
    print(f"Sending image: {image_path}\n")
    
    try:
        # Open and send the image file
        with open(image_path, 'rb') as img_file:
            files = {'file': img_file}
            response = requests.post(url, files=files)
            response.raise_for_status()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response:")
        print(json.dumps(response.json(), indent=2))
        return True
        
    except requests.exceptions.ConnectionError:
        print("✗ Error: Could not connect to the server. Make sure it's running on port 8002.")
        return False
    except requests.exceptions.RequestException as e:
        print(f"✗ Error: {e}")
        return False

def get_classes():
    """Get the list of all supported disease classes"""
    url = f"{BASE_URL}/classes"
    
    print(f"Fetching disease classes from {url}\n")
    
    try:
        response = requests.get(url)
        response.raise_for_status()
        
        data = response.json()
        print(f"Total Classes: {data['total_classes']}")
        print(f"Classes: {json.dumps(data['classes'], indent=2)}\n")
        return True
        
    except requests.exceptions.ConnectionError:
        print("✗ Error: Could not connect to the server.\n")
        return False
    except requests.exceptions.RequestException as e:
        print(f"✗ Error: {e}\n")
        return False

def find_sample_image():
    """Try to find a sample image in common locations"""
    common_paths = [
        'sample.jpg',
        'sample.png',
        'test.jpg',
        'test.png',
        'uploads/sample.jpg',
        'uploads/test.jpg',
        '../../../Crop-Disease-Detection-master/uploads/',  # Check original project
    ]
    
    for path in common_paths:
        if os.path.exists(path):
            return path
    
    return None

if __name__ == "__main__":
    print("=" * 70)
    print("Crop Disease Detection Service - Test Script")
    print("=" * 70 + "\n")
    
    # Test health check first
    if not test_health():
        print("\n✗ Cannot proceed. Server is not running on port 8002.")
        print("\nTo start the server, run:")
        print("  cd disease_detection_service")
        print("  uvicorn main:app --port 8002 --reload")
        exit(1)
    
    # Get classes
    get_classes()
    
    # Test prediction with image
    # Try to find a sample image
    image_path = find_sample_image()
    
    if image_path is None:
        print("=" * 70)
        print("No sample image found.")
        print("\nTo test the /predict endpoint, provide an image file:")
        print("  python test_disease.py <path_to_image>")
        print("\nExample:")
        print("  python test_disease.py sample.jpg")
        print("  python test_disease.py C:\\path\\to\\leaf_image.png")
        print("=" * 70)
    else:
        print("=" * 70)
        print("Found sample image, testing prediction...")
        print("=" * 70 + "\n")
        test_predict(image_path)
    
    # Allow passing image path as command line argument
    import sys
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
        print("\n" + "=" * 70)
        print("Testing with provided image...")
        print("=" * 70 + "\n")
        test_predict(image_path)
    
    print("\n" + "=" * 70)
    print("Test completed!")
    print("=" * 70)
