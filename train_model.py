"""
Train and save the ML model for use in the API
Run this script to train the model from your Excel data
"""

from model_service import predictor
import os

# Path to your Excel file (update this to match your actual path)
EXCEL_PATH = "C:/Users/HP/Desktop/project/Product__project_data.xlsx"

def train_and_save_model():
    print("🤖 Training ML Model...")
    print(f"📂 Loading data from: {EXCEL_PATH}")
    
    if not os.path.exists(EXCEL_PATH):
        print(f"❌ Error: Excel file not found at {EXCEL_PATH}")
        print("Please update the EXCEL_PATH variable in this script.")
        return False
    
    success = predictor.train_model(EXCEL_PATH)
    
    if success:
        print("\n✅ Model training complete!")
        print("✅ Model saved successfully!")
        print("\nYou can now start the FastAPI server with:")
        print("  uvicorn Project_api:app --reload")
    else:
        print("\n❌ Model training failed. Please check the error messages above.")
    
    return success

if __name__ == "__main__":
    train_and_save_model()
