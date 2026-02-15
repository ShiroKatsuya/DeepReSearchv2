import { motion } from 'framer-motion';
import { useTranslation, Trans } from 'react-i18next';
import { Search, BarChart3, Layers, FlaskConical, ShieldCheck, RefreshCw } from 'lucide-react';

const featureIcons = [
    { icon: Search, color: '#0d9488' },
    { icon: BarChart3, color: '#3b82f6' },
    { icon: Layers, color: '#8b5cf6' },
    { icon: FlaskConical, color: '#f59e0b' },
    { icon: ShieldCheck, color: '#10b981' },
    { icon: RefreshCw, color: '#ef4444' }
];

export default function FeatureSection() {
    const { t } = useTranslation();

    return (
        <section className="features" id="features" aria-label="Platform features">
            <div className="features__inner">
                <motion.div
                    className="features__header"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="features__title">
                        <Trans i18nKey="features.section_title" components={{ 1: <span className="features__title-gradient" /> }} />
                    </h2>
                    <p className="features__subtitle">
                        {t('features.section_subtitle')}
                    </p>
                </motion.div>

                <div className="features__grid">
                    {featureIcons.map((feature, i) => (
                        <motion.div
                            key={i}
                            className="features__card"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        >
                            <div
                                className="features__card-icon"
                                style={{ backgroundColor: `${feature.color}15`, color: feature.color }}
                            >
                                <feature.icon size={24} />
                            </div>
                            <h3 className="features__card-title">{t(`features.items.${i}.title`)}</h3>
                            <p className="features__card-desc">{t(`features.items.${i}.description`)}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
