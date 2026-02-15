import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Sun, Moon, Menu, X, Wifi, WifiOff, Monitor } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar({ darkMode, setDarkMode, modelConfig }) {
    const { t } = useTranslation();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Model status indicator
    const getStatusInfo = () => {
        if (!modelConfig || modelConfig.isLoading) {
            return { color: 'var(--color-text-muted)', label: t('navbar.checking'), icon: Monitor };
        }
        if (modelConfig.isFallback) {
            return { color: '#f59e0b', label: t('navbar.fallback', { provider: modelConfig.provider }), icon: WifiOff };
        }
        if (modelConfig.isSimulation) {
            return { color: '#6b7280', label: t('navbar.simulation'), icon: Monitor };
        }
        return { color: '#10b981', label: t('navbar.live', { provider: modelConfig.provider, model: modelConfig.model }), icon: Wifi };
    };

    const statusInfo = getStatusInfo();
    const StatusIcon = statusInfo.icon;

    return (
        <>
            {/* Fallback/Simulation banner */}
            {modelConfig && (modelConfig.isFallback || (modelConfig.isSimulation && !modelConfig.isLoading)) && (
                <motion.div
                    className="model-banner"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    style={{
                        background: modelConfig.isFallback
                            ? 'linear-gradient(90deg, #f59e0b22, #f59e0b11)'
                            : 'linear-gradient(90deg, #6b728022, #6b728011)',
                        borderBottom: `1px solid ${modelConfig.isFallback ? '#f59e0b33' : '#6b728033'}`,
                        padding: '6px 16px',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        color: modelConfig.isFallback ? '#f59e0b' : '#6b7280',
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1001,
                    }}
                >
                    {modelConfig.isFallback
                        ? t('navbar.banner.fallback')
                        : t('navbar.banner.simulation')}
                </motion.div>
            )}

            <motion.nav
                className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
                initial={{ y: -80 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                role="navigation"
                aria-label="Main navigation"
                style={{
                    top: modelConfig && (modelConfig.isFallback || (modelConfig.isSimulation && !modelConfig.isLoading))
                        ? '30px'
                        : '0',
                }}
            >
                <div className="navbar__inner">
                    <a href="/" className="navbar__logo" aria-label={t('app.title')}>
                        <div className="navbar__logo-icon">
                            <Activity size={22} />
                        </div>
                        <span className="navbar__logo-text">
                            Deep<span className="navbar__logo-highlight">Re</span>Search
                        </span>
                        <span className="navbar__logo-badge">{t('navbar.logo_badge')}</span>
                    </a>

                    <div className={`navbar__links ${mobileOpen ? 'navbar__links--open' : ''}`}>
                        <a href="#features" className="navbar__link" onClick={() => setMobileOpen(false)}>{t('navbar.features')}</a>
                        {/* <a href="#how-it-works" className="navbar__link" onClick={() => setMobileOpen(false)}>{t('navbar.howItWorks')}</a>
                        <a href="#about" className="navbar__link" onClick={() => setMobileOpen(false)}>{t('navbar.about')}</a> */}
                    </div>

                    <div className="navbar__actions">
                        {/* Model status indicator */}
                        <div
                            className="navbar__model-status"
                            title={statusInfo.label}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: 'var(--color-surface-elevated)',
                                border: `1px solid ${statusInfo.color}33`,
                                fontSize: '0.75rem',
                                color: statusInfo.color,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}
                            onClick={() => modelConfig?.refresh?.()}
                        >
                            <span style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: statusInfo.color,
                                display: 'inline-block',
                                animation: modelConfig?.isLoading ? 'pulse 1.5s infinite' : 'none',
                            }} />
                            <StatusIcon size={12} />
                            <span className="navbar__model-label">{statusInfo.label}</span>
                        </div>

                        <LanguageSwitcher />

                        <button
                            className="navbar__theme-toggle"
                            onClick={() => setDarkMode(!darkMode)}
                            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                            title={darkMode ? 'Light mode' : 'Dark mode'}
                        >
                            <AnimatePresence mode="wait">
                                {darkMode ? (
                                    <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                        <Sun size={18} />
                                    </motion.div>
                                ) : (
                                    <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                        <Moon size={18} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </button>

                        <button
                            className="navbar__mobile-toggle"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            aria-label="Toggle menu"
                            aria-expanded={mobileOpen}
                        >
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </motion.nav>
        </>
    );
}
