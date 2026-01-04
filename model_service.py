"""
ML Model Service for Product Category Prediction
Handles model training, loading, and prediction
"""

import pandas as pd
import joblib
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

MODEL_PATH = "product_category_model.pkl"

class ProductCategoryPredictor:
    def __init__(self):
        self.model = None
        
    def train_model(self, excel_path):
        """Train the model from Excel file"""
        try:
            df = pd.read_excel(excel_path)
            X = df['product_name']
            y = df['category']
            
            # Create pipeline with TF-IDF and Logistic Regression
            self.model = Pipeline([
                ('vectorizer', TfidfVectorizer()),
                ('classifier', LogisticRegression(max_iter=1000))
            ])
            
            self.model.fit(X, y)
            self.save_model()
            print(f"✅ Model trained successfully with {len(df)} samples")
            return True
        except Exception as e:
            print(f"❌ Error training model: {e}")
            return False
    
    def save_model(self):
        """Save the trained model to disk"""
        if self.model:
            joblib.dump(self.model, MODEL_PATH)
            print(f"✅ Model saved to {MODEL_PATH}")
    
    def load_model(self):
        """Load the model from disk"""
        if os.path.exists(MODEL_PATH):
            self.model = joblib.load(MODEL_PATH)
            print(f"✅ Model loaded from {MODEL_PATH}")
            return True
        else:
            print(f"⚠️ Model file not found at {MODEL_PATH}")
            return False
    
    def predict(self, product_name: str) -> str:
        """Predict category for a product name"""
        if self.model is None:
            raise ValueError("Model not loaded. Train or load model first.")
        
        prediction = self.model.predict([product_name])
        return prediction[0]
    
    def predict_proba(self, product_name: str) -> dict:
        """Get prediction probabilities for all categories"""
        if self.model is None:
            raise ValueError("Model not loaded. Train or load model first.")
        
        probabilities = self.model.predict_proba([product_name])[0]
        classes = self.model.classes_
        
        return {
            str(cls): float(prob) 
            for cls, prob in zip(classes, probabilities)
        }

# Global predictor instance
predictor = ProductCategoryPredictor()

# Try to load existing model on startup
predictor.load_model()
