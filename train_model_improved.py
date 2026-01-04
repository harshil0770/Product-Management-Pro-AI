"""
Properly train ML model with improved settings
This will fix the "everything is Electronics" issue
"""

import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

def train_improved_model():
    print("=" * 60)
    print("TRAINING IMPROVED ML MODEL")
    print("=" * 60)
    
    # Load the Excel data
    excel_path = "C:/Users/HP/Desktop/project/Product__project_data.xlsx"
    print(f"\n📂 Loading data from: {excel_path}")
    df = pd.read_excel(excel_path)
    
    print(f"✅ Loaded {len(df)} products")
    print(f"\n📊 Category Distribution:")
    print(df.iloc[:, 1].value_counts())
    
    # Prepare data
    X = df.iloc[:, 0]  # product_name column
    y = df.iloc[:, 1]  # category column
    
    # Split for testing
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\n🔄 Training on {len(X_train)} products, testing on {len(X_test)}")
    
    # Create improved pipeline
    model = Pipeline([
        ('vectorizer', TfidfVectorizer(
            lowercase=True,
            max_features=500,
            ngram_range=(1, 2),  # Use both single words and pairs
            min_df=1,
            max_df=0.9
        )),
        ('classifier', LogisticRegression(
            max_iter=2000,
            random_state=42,
            C=1.0,
            solver='lbfgs'
        ))
    ])
    
    # Train the model
    print("\n🎓 Training model...")
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n✅ Training Complete!")
    print(f"📈 Accuracy on test set: {accuracy * 100:.2f}%")
    
    print(f"\n📋 Detailed Classification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save the model
    model_path = "product_category_model.pkl"
    joblib.dump(model, model_path)
    print(f"\n💾 Model saved to: {model_path}")
    
    # Test with real examples
    print("\n" + "=" * 60)
    print("🧪 TESTING MODEL WITH REAL EXAMPLES")
    print("=" * 60)
    
    test_cases = [
        "Sugar",
        "Rice",
        "iPhone 15 Pro",
        "Samsung Galaxy",
        "Rich Dad Poor Dad",
        "Python Programming Book",
        "Blue Jeans",
        "Nike Shoes",
        "T-Shirt",
        "Lipstick",
        "Coffee Table",
        "Laptop",
        "Wireless Mouse"
    ]
    
    print("\nPredictions:")
    for product in test_cases:
        prediction = model.predict([product])[0]
        # Get prediction probabilities
        proba = model.predict_proba([product])[0]
        max_proba = max(proba) * 100
        print(f"  • {product:30s} → {prediction:15s} (confidence: {max_proba:.1f}%)")
    
    print("\n" + "=" * 60)
    print("✅ MODEL READY TO USE!")
    print("=" * 60)
    print("\nThe FastAPI server will automatically load this new model.")
    print("Just restart the server (Ctrl+C then run again) if it's running.")
    
    return model

if __name__ == "__main__":
    model = train_improved_model()
