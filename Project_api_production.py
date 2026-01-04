"""
Production-ready FastAPI configuration
Environment variables for deployment
"""

import os
import pymysql
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ===================================
# Environment Configuration
# ===================================

# Database configuration from environment variables
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_PORT = int(os.getenv('MYSQL_PORT', '3306'))
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', 'root')
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'test_api_db')

# Model configuration
MODEL_PATH = os.getenv('MODEL_PATH', './product_category_model.pkl')

# CORS origins - add your frontend URLs
ALLOWED_ORIGINS = os.getenv(
    'CORS_ORIGINS',
    'http://localhost:3000,https://your-frontend.vercel.app'
).split(',')

logger.info(f"Database: {MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}")
logger.info(f"Allowed origins: {ALLOWED_ORIGINS}")

# ===================================
# FastAPI App
# ===================================

app = FastAPI(
    title="Product Management API",
    description="AI-Powered Product Management System",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===================================
# Database Connection
# ===================================

def get_db_connection():
    """Create database connection with environment variables"""
    try:
        connection = pymysql.connect(
            host=MYSQL_HOST,
            port=MYSQL_PORT,
            user=MYSQL_USER,
            password=MYSQL_PASSWORD,
            database=MYSQL_DATABASE,
            cursorclass=pymysql.cursors.DictCursor,
            connect_timeout=10
        )
        logger.info("Database connection successful")
        return connection
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Database connection failed: {str(e)}"
        )

# ===================================
# ML Model Loading
# ===================================

ML_AVAILABLE = False
predictor = None

try:
    from model_service import ProductCategoryPredictor
    predictor = ProductCategoryPredictor()
    predictor.load_model()
    ML_AVAILABLE = True
    logger.info(f"✅ ML model loaded from {MODEL_PATH}")
except Exception as e:
    logger.warning(f"⚠️ ML model not available: {e}")

# ===================================
# Pydantic Models
# ===================================

class Product(BaseModel):
    product_name: str
    predicted_category: str

class ProductResponse(BaseModel):
    id: int
    product_name: str
    predicted_category: str

class PredictRequest(BaseModel):
    product_name: str

class PredictResponse(BaseModel):
    product_name: str
    predicted_category: str
    confidence: Optional[float] = None

# ===================================
# Routes
# ===================================

@app.get("/")
def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Product Management API",
        "version": "1.0.0",
        "ml_available": ML_AVAILABLE,
        "database": "connected"
    }

@app.get("/health")
def health_check():
    """Detailed health check"""
    try:
        connection = get_db_connection()
        connection.close()
        db_status = "connected"
    except:
        db_status = "disconnected"
    
    return {
        "status": "healthy",
        "database": db_status,
        "ml_model": "loaded" if ML_AVAILABLE else "unavailable",
        "environment": {
            "host": MYSQL_HOST,
            "database": MYSQL_DATABASE,
            "port": MYSQL_PORT
        }
    }

@app.get("/products")
def get_products():
    """Get all products"""
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            cursor.execute("SELECT id, product_name, predicted_category FROM products")
            products = cursor.fetchall()
        connection.close()
        
        return {"products": products}
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/products", response_model=ProductResponse)
def create_product(product: Product):
    """Create new product"""
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            sql = "INSERT INTO products (product_name, predicted_category) VALUES (%s, %s)"
            cursor.execute(sql, (product.product_name, product.predicted_category))
            connection.commit()
            
            product_id = cursor.lastrowid
        connection.close()
        
        return ProductResponse(
            id=product_id,
            product_name=product.product_name,
            predicted_category=product.predicted_category
        )
    except Exception as e:
        logger.error(f"Error creating product: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/products/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, product: Product):
    """Update existing product"""
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            sql = """
                UPDATE products 
                SET product_name = %s, predicted_category = %s 
                WHERE id = %s
            """
            cursor.execute(sql, (product.product_name, product.predicted_category, product_id))
            connection.commit()
        connection.close()
        
        return ProductResponse(
            id=product_id,
            product_name=product.product_name,
            predicted_category=product.predicted_category
        )
    except Exception as e:
        logger.error(f"Error updating product: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    """Delete product"""
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM products WHERE id = %s", (product_id,))
            connection.commit()
        connection.close()
        
        return {"message": "Product deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting product: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict", response_model=PredictResponse)
def predict_category(request: PredictRequest):
    """Predict product category using ML"""
    if not ML_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="ML model is not available. Please train the model first."
        )
    
    try:
        predicted_category = predictor.predict(request.product_name)
        
        try:
            confidence = predictor.predict_proba(request.product_name)
        except:
            confidence = None
        
        return PredictResponse(
            product_name=request.product_name,
            predicted_category=predicted_category,
            confidence=confidence
        )
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

# ===================================
# Startup Event
# ===================================

@app.on_event("startup")
async def startup_event():
    """Run on server startup"""
    logger.info("=" * 60)
    logger.info("Product Management API Starting...")
    logger.info("=" * 60)
    
    # Test database connection
    try:
        connection = get_db_connection()
        connection.close()
        logger.info("✅ Database connection verified")
    except Exception as e:
        logger.error(f"❌ Database connection failed: {e}")
    
    # Check ML model
    if ML_AVAILABLE:
        logger.info("✅ ML model ready")
    else:
        logger.warning("⚠️ ML model not available")
   
    logger.info("=" * 60)
    logger.info("Server ready! 🚀")
    logger.info("=" * 60)

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv('PORT', 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
