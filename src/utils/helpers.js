export const getConfidenceColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
};

export const getConfidenceLabel = (score) => {
    if (score >= 80) return 'high';
    if (score >= 60) return 'moderate';
    return 'low';
};

export const getEvidenceBadgeColor = (type) => {
    const colors = {
        'Systematic Review': '#7c3aed',
        'Randomized Controlled Trial': '#2563eb',
        'Clinical Guideline': '#0891b2',
        'Cohort Study': '#059669',
        'Observational Study': '#d97706',
        'Laboratory Study': '#dc2626',
        'Population Study': '#4f46e5',
        'Review Article': '#6366f1',
        'Meta-Analysis': '#9333ea'
    };
    return colors[type] || '#6b7280';
};

export const highlightText = (text, terms) => {
    if (!terms || terms.length === 0) return text;
    const pattern = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${pattern})`, 'gi');
    return text.split(regex);
};

export const formatScore = (score) => {
    const s = score ?? 0.8;
    return Math.round((typeof s === 'number' ? s : 0.8) * 100);
};

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
