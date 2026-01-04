"""
Quick start script to create a sample ML model
This creates a basic model if the Excel file is not found
"""

from model_service import predictor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
import pandas as pd
import os

def create_sample_model():
    """Create a sample model with dummy data"""
    print("📦 Creating sample ML model with dummy data...")
    
    # Sample training data
    sample_data = {
        'product_name': [
            'Samsung Galaxy S21', 'iPhone 13 Pro', 'iPad Air', 'MacBook Pro',
            'Dell XPS 13', 'HP Laptop', 'Sony Headphones', 'Wireless Mouse',
            'Python Programming', 'Data Science Book', 'Machine Learning Guide',
            'Fiction Novel', 'Cookbook Recipes', 'History Book',
            'Nike Shoes', 'Adidas T-Shirt', 'Jeans', 'Winter Jacket',
            'Sofa Set', 'Dining Table', 'LED TV', 'Coffee Maker',
            'Laptop Charger', 'USB Cable', 'Power Bank', 'Keyboard'
        ],
        'category': [
            'Electronics', 'Electronics', 'Electronics', 'Electronics',
            'Electronics', 'Electronics', 'Electronics', 'Electronics',
            'Books', 'Books', 'Books', 'Books', 'Books', 'Books',
            'Clothing', 'Clothing', 'Clothing', 'Clothing',
            'Home', 'Home', 'Electronics', 'Home',
            'Electronics', 'Electronics', 'Electronics', 'Electronics'
        ]
    }
    
    df = pd.DataFrame(sample_data)
    X = df['product_name']
    y = df['category']
    
    # Create and train pipeline
    predictor.model = Pipeline([
        ('vectorizer', TfidfVectorizer()),
        ('classifier', LogisticRegression(max_iter=1000))
    ])
    
    predictor.model.fit(X, y)
    predictor.save_model()
    
    print("✅ Sample model created and saved!")
    print("\n🧪 Testing predictions:")
    test_products = [
        "Sony PlayStation 5",
        "Harry Potter Book",
        "Blue T-Shirt",
        "Coffee Table"
    ]
    
    for product in test_products:
        pred = predictor.predict(product)
        print(f"  • {product} → {pred}")
    
    print("\n✅ Model is ready to use!")
    print("💡 You can replace this with your actual model by running train_model.py")

if __name__ == "__main__":
    create_sample_model()
