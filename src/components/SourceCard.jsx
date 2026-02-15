import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ExternalLink, BookOpen, Award } from 'lucide-react';
import { getEvidenceBadgeColor, formatScore } from '../utils/helpers';

export default function SourceCard({ source, index }) {
    const { t } = useTranslation();
    const evidenceType = source?.evidenceType || 'web';
    const badgeColor = getEvidenceBadgeColor(evidenceType);
    const scorePercent = formatScore(source?.relevanceScore);
    const authors = source?.authors || [];
    const excerpt = source?.excerpt || '';
    const highlightTerms = source?.highlightTerms || [];
    const hasJournalMeta = source?.journal || source?.year || source?.volume || source?.pages;
    const sourceUrl = source?.url || '#';

    const highlightExcerpt = (text, terms) => {
        if (!terms || terms.length === 0 || !text) return text;
        const pattern = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
        const parts = text.split(new RegExp(`(${pattern})`, 'gi'));
        return parts.map((part, i) => {
            const isHighlight = terms.some(term => term.toLowerCase() === part.toLowerCase());
            return isHighlight
                ? <mark key={i} className="source-card__highlight">{part}</mark>
                : part;
        });
    };

    return (
        <motion.article
            className="source-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            role="article"
            aria-label={`${t('source.source_index', { index: index + 1 })}: ${source?.title || ''}`}
        >
            <div className="source-card__header">
                <span className="source-card__index">[{index + 1}]</span>
                <div className="source-card__meta">
                    <span
                        className="source-card__badge"
                        style={{ backgroundColor: `${badgeColor}20`, color: badgeColor, borderColor: `${badgeColor}40` }}
                    >
                        <Award size={12} />
                        {t(`evidence.${evidenceType}`)}
                    </span>
                    <div className="source-card__score-bar">
                        <div className="source-card__score-label">{t('source.relevance')}</div>
                        <div className="source-card__score-track">
                            <motion.div
                                className="source-card__score-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${scorePercent}%` }}
                                transition={{ delay: index * 0.1 + 0.3, duration: 0.8, ease: 'easeOut' }}
                                style={{ backgroundColor: scorePercent > 85 ? '#10b981' : scorePercent > 70 ? '#f59e0b' : '#ef4444' }}
                            />
                        </div>
                        <span className="source-card__score-value">{scorePercent}%</span>
                    </div>
                </div>
            </div>

            <h3 className="source-card__title">
                <BookOpen size={16} className="source-card__title-icon" />
                {source?.title || t('source.untitled')}
            </h3>

            {authors.length > 0 && (
                <div className="source-card__authors">
                    {authors.join(', ')}
                </div>
            )}

            {hasJournalMeta && (
                <div className="source-card__journal">
                    {source.journal && <em>{source.journal}</em>}
                    {source.journal && (source.year || source.volume || source.pages) && ' · '}
                    {source.year}
                    {source.volume && ` · Vol. ${source.volume}`}
                    {source.pages && ` · pp. ${source.pages}`}
                </div>
            )}

            {excerpt && (
                <blockquote className="source-card__excerpt">
                    "{highlightExcerpt(excerpt, highlightTerms)}"
                </blockquote>
            )}

            <div className="source-card__footer">
                {source?.doi ? (
                    <a
                        href={`https://doi.org/${source.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-card__link"
                        aria-label={`${t('source.view_doi')}: ${source.doi}`}
                    >
                        <ExternalLink size={14} />
                        DOI: {source.doi}
                    </a>
                ) : null}
                {source?.pmid ? (
                    <a
                        href={`https://pubmed.ncbi.nlm.nih.gov/${source.pmid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-card__link"
                        aria-label={`${t('source.view_pubmed')}: ${source.pmid}`}
                    >
                        <ExternalLink size={14} />
                        PMID: {source.pmid}
                    </a>
                ) : null}
                {!source?.doi && !source?.pmid && sourceUrl !== '#' && (
                    <a
                        href={sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-card__link"
                        aria-label={t('source.view_source')}
                    >
                        <ExternalLink size={14} />
                        {t('source.view_source')}
                    </a>
                )}
            </div>
        </motion.article>
    );
}
