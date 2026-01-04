import { useState, useEffect, lazy, Suspense } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Box, PackageOpen, Sparkles, Search, Filter, Plus, Trash2, Edit, X, Save, Loader2, TrendingUp, BarChart3, Command as CommandIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import Fuse from 'fuse.js';
import ParticlesBg from 'particles-bg';
import { productAPI, predictionAPI } from './services/api';
import { getCategoryGradient, getCategoryIcon, celebrate, getGreeting, debounce } from './utils/helpers';
import CommandPalette from './components/CommandPalette';
import Tooltip from './components/Tooltip';
import './App.css';

// Lazy load Dashboard for better performance
const Dashboard = lazy(() => import('./components/Dashboard'));

function App() {
    // State Management
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showDashboard, setShowDashboard] = useState(false);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({ product_name: '', predicted_category: '' });
    const [predicting, setPredicting] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Fuzzy search
    const [fuse, setFuse] = useState(null);

    const commandActions = [
        {
            id: 'add-product',
            name: 'Add Product',
            shortcut: ['a'],
            keywords: 'create new add product',
            icon: <Plus size={18} />,
            perform: () => openAddModal(),
        },
        {
            id: 'toggle-dashboard',
            name: 'Toggle Dashboard',
            shortcut: ['d'],
            keywords: 'analytics charts stats',
            icon: <BarChart3 size={18} />,
            perform: () => setShowDashboard(!showDashboard),
        },
        {
            id: 'clear-filters',
            name: 'Clear Filters',
            shortcut: ['c'],
            keywords: 'reset clear filters',
            icon: <Filter size={18} />,
            perform: () => {
                setSearchQuery('');
                setSelectedCategory('');
            },
        },
    ];

    // ===================================
    // Data Fetching with Fuzzy Search
    // ===================================

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        if (products.length > 0) {
            const fuseInstance = new Fuse(products, {
                keys: ['product_name', 'predicted_category'],
                threshold: 0.3,
                includeScore: true
            });
            setFuse(fuseInstance);
        }
    }, [products]);

    useEffect(() => {
        filterProducts();
    }, [products, searchQuery, selectedCategory]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const data = await productAPI.getAll();
            setProducts(data);

            const uniqueCategories = [...new Set(data.map(p => p.predicted_category))].filter(Boolean);
            setCategories(uniqueCategories);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const filterProducts = () => {
        let filtered = [...products];

        // Fuzzy search
        if (searchQuery && fuse) {
            const results = fuse.search(searchQuery);
            filtered = results.map(result => result.item);
        }

        // Category filter
        if (selectedCategory) {
            filtered = filtered.filter(p => p.predicted_category === selectedCategory);
        }

        setFilteredProducts(filtered);
    };

    // ===================================
    // CRUD Operations with Celebrations
    // ===================================

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!formData.product_name || !formData.predicted_category) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            setSubmitting(true);
            await productAPI.create(formData);
            toast.success('Product created successfully! ✨');
            celebrate(); // Confetti!
            closeModal();
            fetchProducts();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!formData.product_name || !formData.predicted_category) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            setSubmitting(true);
            await productAPI.update(editingProduct.id, formData);
            toast.success('Product updated successfully! ✅');
            closeModal();
            fetchProducts();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return;

        try {
            await productAPI.delete(id);
            toast.success('Product deleted successfully! 🗑️');
            fetchProducts();
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ===================================
    // Modal Management
    // ===================================

    const openAddModal = () => {
        setEditingProduct(null);
        setFormData({ product_name: '', predicted_category: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setFormData({
            product_name: product.product_name,
            predicted_category: product.predicted_category
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
        setFormData({ product_name: '', predicted_category: '' });
    };

    // ===================================
    // ML Prediction with Debouncing
    // ===================================

    const debouncedPredict = debounce(async (value) => {
        if (value.length < 3) return;

        try {
            setPredicting(true);
            const result = await predictionAPI.predictCategory(value);
            if (result?.predicted_category) {
                setFormData(prev => ({ ...prev, predicted_category: result.predicted_category }));
                toast.success(`AI predicted: ${result.predicted_category}`, { icon: '🤖', duration: 2000 });
            }
        } catch (error) {
            console.error('Prediction error:', error);
        } finally {
            setPredicting(false);
        }
    }, 600);

    const handleProductNameChange = (e) => {
        const value = e.target.value;
        setFormData(prev => ({ ...prev, product_name: value }));
        if (!editingProduct) {
            debouncedPredict(value);
        }
    };

    // ===================================
    // Render
    // ===================================

    return (
        <CommandPalette actions={commandActions}>
            <div className="app">
                {/* Particle Background */}
                <ParticlesBg
                    type="cobweb"
                    bg={{
                        position: "fixed",
                        zIndex: 0
                    }}
                    color="#667eea"
                    num={30}
                    config={{
                        num: [4, 7],
                        rps: 0.1,
                        radius: [5, 40],
                        life: [1.5, 3],
                        v: [0.2, 0.5],
                        tha: [-50, 50],
                        alpha: [0.6, 0],
                        scale: [0.1, 0.9],
                        body: "./img/icon.png",
                        position: "all",
                        cross: "dead",
                        random: 10
                    }}
                />

                {/* Morphing Blobs */}
                <div className="bg-blobs">
                    <div className="blob blob-1"></div>
                    <div className="blob blob-2"></div>
                    <div className="blob blob-3"></div>
                </div>

                {/* Toast Notifications */}
                <Toaster
                    position="bottom-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-lg)',
                        },
                    }}
                />

                {/* Main Container */}
                <div className="container">
                    {/* Header */}
                    <motion.header
                        className="header"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="header-content">
                            <div className="logo-section">
                                <motion.div
                                    className="logo-icon"
                                    animate={{ scale: [1, 1.05, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                >
                                    <Box size={28} />
                                </motion.div>
                                <div>
                                    <h1>Product Management <span className="gradient-text">Pro</span></h1>
                                    <p className="subtitle">{getGreeting()}! AI-Powered Category Prediction</p>
                                </div>
                            </div>
                            <div className="header-actions">
                                <Tooltip content="Toggle Analytics Dashboard (D)">
                                    <button
                                        className={`btn btn-secondary ${showDashboard ? 'active' : ''}`}
                                        onClick={() => setShowDashboard(!showDashboard)}
                                    >
                                        <TrendingUp size={20} />
                                        <span>Analytics</span>
                                    </button>
                                </Tooltip>

                                <Tooltip content="Press Ctrl+K to open Command Palette">
                                    <div style={{ display: 'inline-block' }}>
                                        <span className="btn btn-secondary" style={{ cursor: 'default' }}>
                                            <CommandIcon size={20} />
                                        </span>
                                    </div>
                                </Tooltip>

                                <Tooltip content="Add New Product (A)">
                                    <button className="btn btn-primary" onClick={openAddModal}>
                                        <Plus size={20} />
                                        <span>Add Product</span>
                                    </button>
                                </Tooltip>
                            </div>
                        </div>
                    </motion.header>

                    {/* Stats Cards */}
                    <motion.div
                        className="stats-grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Tooltip content="Total products in your database">
                            <div className="stat-card glass glass-hover">
                                <div className="stat-icon" style={{ background: 'var(--gradient-primary)' }}>
                                    <PackageOpen size={24} />
                                </div>
                                <div>
                                    <h3 className="stat-value">{products.length}</h3>
                                    <p className="stat-label">Total Products</p>
                                </div>
                            </div>
                        </Tooltip>

                        <Tooltip content="Number of unique product categories">
                            <div className="stat-card glass glass-hover">
                                <div className="stat-icon" style={{ background: 'var(--gradient-secondary)' }}>
                                    <Filter size={24} />
                                </div>
                                <div>
                                    <h3 className="stat-value">{categories.length}</h3>
                                    <p className="stat-label">Categories</p>
                                </div>
                            </div>
                        </Tooltip>

                        <Tooltip content="Machine Learning powered predictions">
                            <div className="stat-card glass glass-hover">
                                <div className="stat-icon" style={{ background: 'var(--gradient-accent)' }}>
                                    <Sparkles size={24} />
                                </div>
                                <div>
                                    <h3 className="stat-value">AI</h3>
                                    <p className="stat-label">ML Powered</p>
                                </div>
                            </div>
                        </Tooltip>
                    </motion.div>

                    {/* Dashboard Charts */}
                    {showDashboard && (
                        <Suspense fallback={
                            <div className="loading-state">
                                <Loader2 className="spinner" size={48} />
                                <p>Loading dashboard...</p>
                            </div>
                        }>
                            <Dashboard products={products} />
                        </Suspense>
                    )}

                    {/* Search & Filter */}
                    <motion.div
                        className="controls"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="search-box glass">
                            <Search size={20} />
                            <input
                                type="text"
                                placeholder="Fuzzy search products (try with typos)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <motion.button
                                    className="clear-btn"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    onClick={() => setSearchQuery('')}
                                >
                                    <X size={16} />
                                </motion.button>
                            )}
                        </div>
                        <select
                            className="filter-select glass"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>
                                    {getCategoryIcon(cat)} {cat}
                                </option>
                            ))}
                        </select>
                    </motion.div>

                    {/* Products Grid with 3D Tilt */}
                    <div className="products-section">
                        {loading ? (
                            <div className="loading-state">
                                <Loader2 className="spinner" size={48} />
                                <p>Loading products...</p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <motion.div
                                className="empty-state"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                            >
                                <PackageOpen size={64} strokeWidth={1.5} />
                                <h3>No products found</h3>
                                <p>{products.length === 0 ? 'Start by adding your first product' : 'Try adjusting your search or filter'}</p>
                                {products.length === 0 && (
                                    <button className="btn btn-primary" onClick={openAddModal} style={{ marginTop: 'var(--space-4)' }}>
                                        <Plus size={20} />
                                        Add Your First Product
                                    </button>
                                )}
                            </motion.div>
                        ) : (
                            <motion.div className="products-grid" layout>
                                <AnimatePresence>
                                    {filteredProducts.map((product, index) => (
                                        <Tilt
                                            key={product.id}
                                            scale={1.02}
                                            tiltMaxAngleX={5}
                                            tiltMaxAngleY={5}
                                            glareEnable={true}
                                            glareMaxOpacity={0.15}
                                            glareColor="#ffffff"
                                            glarePosition="all"
                                        >
                                            <motion.div
                                                className="product-card glass glass-hover"
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                transition={{ delay: index * 0.05 }}
                                                layout
                                            >
                                                <div className="product-header">
                                                    <span className="product-id">#{product.id}</span>
                                                    <div className="product-actions">
                                                        <Tooltip content="Edit product">
                                                            <button
                                                                className="icon-btn ripple"
                                                                onClick={() => openEditModal(product)}
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                        </Tooltip>
                                                        <Tooltip content="Delete product">
                                                            <button
                                                                className="icon-btn delete-btn ripple"
                                                                onClick={() => handleDelete(product.id, product.product_name)}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                                <h3 className="product-name">{product.product_name}</h3>
                                                <div
                                                    className="category-badge"
                                                    style={{ background: getCategoryGradient(product.predicted_category) }}
                                                >
                                                    <span>{getCategoryIcon(product.predicted_category)}</span>
                                                    <span>{product.predicted_category}</span>
                                                </div>
                                            </motion.div>
                                        </Tilt>
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Modal with Enhanced Animations */}
                <AnimatePresence>
                    {isModalOpen && (
                        <motion.div
                            className="modal-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeModal}
                        >
                            <motion.div
                                className="modal glass"
                                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="modal-header">
                                    <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                                    <button className="icon-btn" onClick={closeModal}>
                                        <X size={20} />
                                    </button>
                                </div>
                                <form onSubmit={editingProduct ? handleUpdate : handleCreate}>
                                    <div className="form-group">
                                        <label htmlFor="productName">
                                            <Box size={16} />
                                            Product Name
                                        </label>
                                        <input
                                            id="productName"
                                            type="text"
                                            value={formData.product_name}
                                            onChange={handleProductNameChange}
                                            placeholder="Enter product name..."
                                            required
                                            autoFocus
                                            className="glass"
                                        />
                                        {!editingProduct && (
                                            <p className="hint">⚡ Type to get AI prediction</p>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="category">
                                            <Filter size={16} />
                                            Category
                                        </label>
                                        <input
                                            id="category"
                                            type="text"
                                            value={formData.predicted_category}
                                            onChange={(e) => setFormData(prev => ({ ...prev, predicted_category: e.target.value }))}
                                            placeholder="Category..."
                                            required
                                            className="glass"
                                        />
                                        {predicting && (
                                            <motion.div
                                                className="prediction-badge"
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                            >
                                                <Sparkles size={16} />
                                                <span>AI is predicting...</span>
                                            </motion.div>
                                        )}
                                    </div>
                                    <div className="modal-actions">
                                        <button type="button" className="btn btn-secondary ripple" onClick={closeModal}>
                                            <X size={20} />
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-primary ripple" disabled={submitting}>
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="spinner" size={20} />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save size={20} />
                                                    {editingProduct ? 'Update' : 'Add'} Product
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </CommandPalette>
    );
}

export default App;
