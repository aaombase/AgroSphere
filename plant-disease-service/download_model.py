"""
Script to help download plant disease detection model
"""
import os
import sys
import requests
from pathlib import Path


def print_header(text):
    """Print formatted header"""
    print("\n" + "=" * 60)
    print(f"  {text}")
    print("=" * 60)


def download_file(url, destination):
    """Download file with progress bar"""
    print(f"\n📥 Downloading from: {url}")
    print(f"📁 Saving to: {destination}")
    
    try:
        response = requests.get(url, stream=True)
        response.raise_for_status()
        
        total_size = int(response.headers.get('content-length', 0))
        block_size = 8192
        downloaded = 0
        
        with open(destination, 'wb') as f:
            for chunk in response.iter_content(chunk_size=block_size):
                if chunk:
                    f.write(chunk)
                    downloaded += len(chunk)
                    
                    if total_size > 0:
                        percent = (downloaded / total_size) * 100
                        print(f"\rProgress: {percent:.1f}% ({downloaded}/{total_size} bytes)", end='')
        
        print("\n✅ Download complete!")
        return True
        
    except Exception as e:
        print(f"\n❌ Download failed: {e}")
        return False


def main():
    """Main function"""
    print_header("Plant Disease Model Downloader")
    
    print("\n🌿 This script helps you download the plant disease detection model.")
    print("\nAvailable options:")
    print("\n1. Download from direct URL (if you have one)")
    print("2. Get instructions for manual download")
    print("3. Use sample/mock model for testing")
    
    choice = input("\nEnter your choice (1-3): ").strip()
    
    models_dir = Path("models")
    models_dir.mkdir(exist_ok=True)
    
    if choice == "1":
        print("\n📝 Enter the direct download URL for the .dlpk model:")
        url = input("URL: ").strip()
        
        if not url:
            print("❌ No URL provided")
            return
        
        destination = models_dir / "plant_leaf_disease_classification.dlpk"
        
        if download_file(url, destination):
            print(f"\n✅ Model saved to: {destination}")
            print("\n🚀 You can now start the service!")
            print("   Run: docker-compose up -d")
        else:
            print("\n❌ Failed to download model")
    
    elif choice == "2":
        print_header("Manual Download Instructions")
        
        print("\n📚 Follow these steps:")
        print("\n1. Visit ArcGIS Living Atlas:")
        print("   https://livingatlas.arcgis.com/")
        
        print("\n2. Search for: 'Plant Disease Classification'")
        
        print("\n3. Download the .dlpk model file")
        
        print("\n4. Place it in the models/ directory:")
        print("   models/plant_leaf_disease_classification.dlpk")
        
        print("\n5. Verify:")
        print("   ls models/")
        
        print("\n📖 For detailed instructions, see:")
        print("   HOW_TO_DOWNLOAD_MODEL.md")
        
        print("\n🔗 Alternative sources:")
        print("   - ArcGIS Hub: https://hub.arcgis.com/")
        print("   - Esri GitHub: https://github.com/Esri")
        print("   - Hugging Face: https://huggingface.co/models")
    
    elif choice == "3":
        print_header("Using Mock Model for Testing")
        
        print("\n🧪 Creating mock model file for testing...")
        
        mock_file = models_dir / "plant_leaf_disease_classification.dlpk"
        mock_file.touch()
        
        print(f"✅ Created mock model file: {mock_file}")
        
        print("\n⚠️  NOTE: This is a dummy file for testing only!")
        print("   The service will use a mock predictor that returns random results.")
        print("   For production use, download the actual model.")
        
        print("\n🚀 You can now test the service:")
        print("   1. Start: docker-compose up -d")
        print("   2. Test: curl http://localhost:8000/health")
        print("   3. Predict: curl -X POST http://localhost:8000/predict -F 'file=@test_leaf.jpg'")
    
    else:
        print("❌ Invalid choice")
        return
    
    print("\n" + "=" * 60)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⏹️  Cancelled by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)
