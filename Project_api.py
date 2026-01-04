"""
Premium Product CRUD API with ML Integration
FastAPI backend for product management with category prediction
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pymysql
from typing import Optional
import logging

# Import ML model service
try:
    from model_service import predictor
    ML_AVAILABLE = True
except Exception as e:
    print(f"⚠️ ML model not available: {e}")
    ML_AVAILABLE = False

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Product Management API",
    description="Premium CRUD API with ML-powered category prediction",
    version="2.0.0"
)

# ---------- CORS Configuration ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Database Connection ----------
def get_conn():
    """Create database connection"""
    try:
        return pymysql.connect(
            host="localhost",
            user="root",
            password="root",
            database="test_api_db",
            cursorclass=pymysql.cursors.DictCursor
        )
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        raise HTTPException(status_code=500, detail="Database connection failed")

# ---------- Pydantic Schemas ----------
class Product(BaseModel):
    product_name: str = Field(..., min_length=1, max_length=255, description="Product name")
    predicted_category: str = Field(..., min_length=1, max_length=100, description="Product category")

class ProductResponse(BaseModel):
    id: int
    product_name: str
    predicted_category: str

class PredictRequest(BaseModel):
    product_name: str = Field(..., min_length=1, description="Product name to predict category for")

class PredictResponse(BaseModel):
    product_name: str
    predicted_category: str
    confidence: Optional[dict] = None

# ---------- API Endpoints ----------

@app.get("/", tags=["Health"])
def home():
    """API health check"""
    return {
        "message": "Product Management API is running! 🚀",
        "version": "2.0.0",
        "ml_available": ML_AVAILABLE,
        "endpoints": {
            "products": "/products",
            "predict": "/predict",
            "docs": "/docs"
        }
    }

@app.get("/health", tags=["Health"])
def health_check():
    """Detailed health check"""
    try:
        conn = get_conn()
        conn.close()
        db_status = "healthy"
    except:
        db_status = "unhealthy"
    
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "database": db_status,
        "ml_model": "available" if ML_AVAILABLE else "unavailable"
    }

# ---------- ML Prediction Endpoint ----------
@app.post("/predict", response_model=PredictResponse, tags=["ML"])
def predict_category(request: PredictRequest):
    """Predict product category using ML model"""
    if not ML_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="ML model is not available. Please train the model first."
        )
    
    try:
        predicted_category = predictor.predict(request.product_name)
        
        # Get confidence scores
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

# ---------- CRUD Operations ----------

@app.get("/products", tags=["Products"])
def get_products():
    """Get all products"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        cur.execute("SELECT * FROM products ORDER BY id DESC")
        data = cur.fetchall()
        return {"products": data, "count": len(data)}
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch products")
    finally:
        conn.close()

@app.get("/products/{product_id}", response_model=ProductResponse, tags=["Products"])
def get_product(product_id: int):
    """Get a single product by ID"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        cur.execute("SELECT * FROM products WHERE id=%s", (product_id,))
        product = cur.fetchone()
        
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return product
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching product: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch product")
    finally:
        conn.close()

@app.post("/products", tags=["Products"])
def create_product(product: Product):
    """Create a new product"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        query = """
        INSERT INTO products (product_name, predicted_category)
        VALUES (%s, %s)
        """
        cur.execute(query, (product.product_name, product.predicted_category))
        conn.commit()
        
        new_id = cur.lastrowid
        
        return {
            "message": "Product created successfully! ✨",
            "product_id": new_id,
            "product": {
                "id": new_id,
                "product_name": product.product_name,
                "predicted_category": product.predicted_category
            }
        }
    except Exception as e:
        conn.rollback()
        logger.error(f"Error creating product: {e}")
        raise HTTPException(status_code=500, detail="Failed to create product")
    finally:
        conn.close()

@app.put("/products/{product_id}", tags=["Products"])
def update_product(product_id: int, product: Product):
    """Update an existing product"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        query = """
        UPDATE products
        SET product_name=%s, predicted_category=%s
        WHERE id=%s
        """
        cur.execute(query, (product.product_name, product.predicted_category, product_id))
        conn.commit()
        
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return {
            "message": "Product updated successfully! ✅",
            "product_id": product_id,
            "product": {
                "id": product_id,
                "product_name": product.product_name,
                "predicted_category": product.predicted_category
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        conn.rollback()
        logger.error(f"Error updating product: {e}")
        raise HTTPException(status_code=500, detail="Failed to update product")
    finally:
        conn.close()

@app.delete("/products/{product_id}", tags=["Products"])
def delete_product(product_id: int):
    """Delete a product"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        cur.execute("DELETE FROM products WHERE id=%s", (product_id,))
        conn.commit()
        
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return {
            "message": "Product deleted successfully! 🗑️",
            "product_id": product_id
        }
    except HTTPException:
        raise
    except Exception as e:
        conn.rollback()
        logger.error(f"Error deleting product: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete product")
    finally:
        conn.close()

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Product Management API...")
    print("📚 API Documentation: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)
