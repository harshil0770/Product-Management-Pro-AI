/**
 * Utility functions for premium UI features
 */

import Color from 'color';

/**
 * Generate unique gradient for each category based on name
 */
export const getCategoryGradient = (category) => {
    if (!category) return 'var(--gradient-primary)';

    const hash = hashCode(category);
    const hue = hash % 360;

    const baseColor = Color.hsl(hue, 70, 60);
    const endColor = baseColor.rotate(30).saturate(0.2);

    return `linear-gradient(135deg, ${baseColor.hex()}, ${endColor.hex()})`;
};

/**
 * Hash string to number for consistent colors
 */
const hashCode = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
};

/**
 * Get category icon emoji
 */
export const getCategoryIcon = (category) => {
    const icons = {
        'Electronics': '⚡',
        'Books': '📚',
        'Clothing': '👕',
        'Grocery': '🥬',
        'Food': '🍕',
        'Home': '🏠',
        'Beauty': '💄',
        'Sports': '⚽',
        'Toys': '🎮',
        'default': '📦'
    };
    return icons[category] || icons.default;
};

/**
 * Debounce function for performance
 */
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Trigger confetti celebration
 */
export const celebrate = async () => {
    const confetti = (await import('canvas-confetti')).default;

    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#667eea', '#764ba2', '#00f2fe', '#43e97b']
    });
};

/**
 * Format number with K, M suffixes
 */
export const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
};

/**
 * Get time-based greeting
 */
export const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
};
