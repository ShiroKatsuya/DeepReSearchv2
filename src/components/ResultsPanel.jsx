import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FileText, AlertTriangle, CheckCircle, BookOpen } from 'lucide-react';
import ConfidenceIndicator from './ConfidenceIndicator';
import SourceCard from './SourceCard';

export default function ResultsPanel({ results }) {
    const { t } = useTranslation();
    if (!results) return null;
    const synthesis = results.synthesis ?? {};
    const retrievedDocuments = results.retrievedDocuments ?? [];

    const renderSummary = (text) => {
        // Convert **bold** and [n] citations
        const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i}>{part.slice(2, -2)}</strong>;
            }
            if (/^\[\d+\]$/.test(part)) {
                return (
                    <span key={i} className="results__citation" title={`${t('results.sources')} ${part}`}>
                        {part}
                    </span>
                );
            }
            return part;
        });
    };

    return (
        <motion.section
            className="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            aria-label="Research results"
        >
            <motion.div
                className="results__header"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <CheckCircle size={24} className="results__header-icon" />
                <h2>{t('results.complete')}</h2>
            </motion.div>

            {/* Summary + Confidence */}
            <div className="results__summary-row">
                <motion.div
                    className="results__summary-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="results__summary-header">
                        <FileText size={18} />
                        <h3>{t('results.summary_title')}</h3>
                    </div>
                    <div className="results__summary-text">
                        {renderSummary(synthesis.summary ?? '')}
                    </div>
                    {synthesis.evidenceLevel && (
                        <div className="results__evidence-level">
                            <BookOpen size={14} />
                            <span>{synthesis.evidenceLevel}</span>
                        </div>
                    )}
                </motion.div>

                <motion.div
                    className="results__confidence-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <h3>{t('results.confidence_title')}</h3>
                    <ConfidenceIndicator score={synthesis.confidence ?? 0} size={140} />
                    <p className="results__confidence-note">
                        {t('results.confidence_note')}
                    </p>
                </motion.div>
            </div>

            {/* Key Findings */}
            <motion.div
                className="results__findings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
            >
                <h3 className="results__section-title">{t('results.findings')}</h3>
                <ul className="results__findings-list">
                    {(synthesis.keyFindings ?? []).map((finding, i) => (
                        <motion.li
                            key={i}
                            initial={{ opacity: 0, x: -15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 + i * 0.1 }}
                        >
                            <span className="results__finding-bullet" />
                            {finding}
                        </motion.li>
                    ))}
                </ul>
            </motion.div>

            {/* Limitations */}
            {synthesis.limitations && (
                <motion.div
                    className="results__limitations"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                >
                    <div className="results__limitations-header">
                        <AlertTriangle size={16} />
                        <h4>{t('results.limitations')}</h4>
                    </div>
                    <p>{synthesis.limitations}</p>
                </motion.div>
            )}

            {/* Source Cards */}
            <motion.div
                className="results__sources"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0 }}
            >
                <h3 className="results__section-title">
                    {t('results.sources')} ({retrievedDocuments.length})
                </h3>
                <div className="results__sources-grid">
                    {retrievedDocuments.map((source, i) => (
                        <SourceCard key={source?.id ?? `source-${i}`} source={source} index={i} />
                    ))}
                </div>
            </motion.div>
        </motion.section>
    );
}
