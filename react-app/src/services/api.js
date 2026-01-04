/**
 * API Service Layer
 * Handles all communication with FastAPI backend
 */

import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.detail || error.message || 'An error occurred';
        console.error('API Error:', message);
        return Promise.reject(new Error(message));
    }
);

// ===================================
// Product API Endpoints
// ===================================

export const productAPI = {
    /**
     * Get all products from database
     */
    getAll: async () => {
        try {
            const response = await api.get('/products');
            return response.data.products || [];
        } catch (error) {
            throw new Error(`Failed to fetch products: ${error.message}`);
        }
    },

    /**
     * Get single product by ID
     */
    getById: async (id) => {
        try {
            const response = await api.get(`/products/${id}`);
            return response.data;
        } catch (error) {
            throw new Error(`Failed to fetch product: ${error.message}`);
        }
    },

    /**
     * Create new product
     */
    create: async (productData) => {
        try {
            const response = await api.post('/products', productData);
            return response.data;
        } catch (error) {
            throw new Error(`Failed to create product: ${error.message}`);
        }
    },

    /**
     * Update existing product
     */
    update: async (id, productData) => {
        try {
            const response = await api.put(`/products/${id}`, productData);
            return response.data;
        } catch (error) {
            throw new Error(`Failed to update product: ${error.message}`);
        }
    },

    /**
     * Delete product
     */
    delete: async (id) => {
        try {
            const response = await api.delete(`/products/${id}`);
            return response.data;
        } catch (error) {
            throw new Error(`Failed to delete product: ${error.message}`);
        }
    },
};

// ===================================
// ML Prediction API
// ===================================

export const predictionAPI = {
    /**
     * Predict category for product name using ML model
     */
    predictCategory: async (productName) => {
        try {
            const response = await api.post('/predict', { product_name: productName });
            return response.data;
        } catch (error) {
            // ML model might not be available
            console.warn('Prediction failed:', error.message);
            return null;
        }
    },
};

// ===================================
// Health Check API
// ===================================

export const healthAPI = {
    /**
     * Check API health status
     */
    check: async () => {
        try {
            const response = await api.get('/health');
            return response.data;
        } catch (error) {
            return { status: 'unhealthy', error: error.message };
        }
    },
};

export default api;
