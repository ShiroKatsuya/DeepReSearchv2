import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Dna, Heart, Brain, Pill, Stethoscope, Shield } from 'lucide-react';
import SearchBar from './SearchBar';

const floatingIcons = [
    { Icon: Dna, x: '10%', y: '20%', delay: 0, size: 32 },
    { Icon: Heart, x: '85%', y: '15%', delay: 0.5, size: 28 },
    { Icon: Brain, x: '90%', y: '60%', delay: 1, size: 34 },
    { Icon: Pill, x: '5%', y: '70%', delay: 1.5, size: 26 },
    { Icon: Stethoscope, x: '75%', y: '80%', delay: 2, size: 30 },
    { Icon: Shield, x: '15%', y: '85%', delay: 2.5, size: 24 }
];

export default function Hero({ onSearch, isSearching }) {
    const { t } = useTranslation();

    return (
        <section className="hero" aria-label="Healthcare Deep Research">
            <div className="hero__bg-gradient" />
            <div className="hero__grid-pattern" />

            {/* Floating Medical Icons */}
            {floatingIcons.map(({ Icon, x, y, delay, size }, idx) => (
                <motion.div
                    key={idx}
                    className="hero__floating-icon"
                    style={{ left: x, top: y }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                        opacity: [0.08, 0.15, 0.08],
                        scale: [0.9, 1.1, 0.9],
                        y: [0, -15, 0]
                    }}
                    transition={{
                        duration: 6,
                        delay,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }}
                    aria-hidden="true"
                >
                    <Icon size={size} />
                </motion.div>
            ))}

            <div className="hero__content">
                <motion.div
                    className="hero__badge"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <span className="hero__badge-dot" />
                    {t('hero.badge')}
                </motion.div>

                <motion.h1
                    className="hero__title"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                >
                    {t('hero.title')}{' '}
                    <span className="hero__title-gradient">{t('hero.subtitle')}</span>
                </motion.h1>

                <motion.p
                    className="hero__subtitle"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    {t('hero.description')}
                </motion.p>

                <motion.div
                    className="hero__search-wrapper"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                >
                    <SearchBar onSearch={onSearch} isSearching={isSearching} />
                </motion.div>

                <motion.div
                    className="hero__stats"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                >
                    <div className="hero__stat">
                        <span className="hero__stat-number">36M+</span>
                        <span className="hero__stat-label">{t('hero.stats.articles')}</span>
                    </div>
                    <div className="hero__stat-divider" />
                    <div className="hero__stat">
                        <span className="hero__stat-number">8,500+</span>
                        <span className="hero__stat-label">{t('hero.stats.journals')}</span>
                    </div>
                    <div className="hero__stat-divider" />
                    <div className="hero__stat">
                        <span className="hero__stat-number">450K+</span>
                        <span className="hero__stat-label">{t('hero.stats.trials')}</span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
