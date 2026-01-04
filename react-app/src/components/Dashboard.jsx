/**
 * Dashboard Charts Component
 * Shows category distribution and product trends
 */

import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import './Dashboard.css';

const CHART_COLORS = ['#667eea', '#764ba2', '#00f2fe', '#43e97b', '#f093fb', '#feca57', '#ff6b6b'];

export default function Dashboard({ products }) {
    // Category distribution data
    const categoryData = Object.entries(
        products.reduce((acc, product) => {
            acc[product.predicted_category] = (acc[product.predicted_category] || 0) + 1;
            return acc;
        }, {})
    ).map(([name, value]) => ({ name, value }));

    // Trend data (mock - you can replace with real date-based data)
    const trendData = [
        { month: 'Jan', products: 12 },
        { month: 'Feb', products: 19 },
        { month: 'Mar', products: 25 },
        { month: 'Apr', products: 32 },
        { month: 'May', products: 41 },
        { month: 'Jun', products: products.length }
    ];

    return (
        <motion.div
            className="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
        >
            <h2 className="dashboard-title">📊 Analytics Dashboard</h2>

            <div className="charts-grid">
                {/* Category Distribution Pie Chart */}
                <div className="chart-card glass">
                    <h3>Category Distribution</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="50%"
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Categories Bar Chart */}
                <div className="chart-card glass">
                    <h3>Top Categories</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={categoryData}>
                            <XAxis dataKey="name" stroke="#ffffff80" />
                            <YAxis stroke="#ffffff80" />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            />
                            <Bar dataKey="value" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#667eea" />
                                    <stop offset="100%" stopColor="#764ba2" />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Growth Trend Line Chart */}
                <div className="chart-card glass" style={{ gridColumn: 'span 2' }}>
                    <h3>Product Growth Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={trendData}>
                            <XAxis dataKey="month" stroke="#ffffff80" />
                            <YAxis stroke="#ffffff80" />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="products"
                                stroke="#00f2fe"
                                strokeWidth={3}
                                dot={{ fill: '#00f2fe', r: 6 }}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </motion.div>
    );
}
