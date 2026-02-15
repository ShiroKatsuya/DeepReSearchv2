import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();
    const [isOpen, setIsOpen] = React.useState(false);

    const toggleLanguage = (lang) => {
        i18n.changeLanguage(lang);
        setIsOpen(false);
    };

    const currentLang = i18n.language || 'en';

    return (
        <div className="relative" style={{ position: 'relative' }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-elevated hover:bg-surface-hover transition-colors"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.5rem',
                    background: 'var(--color-surface-elevated)',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text)',
                }}
                aria-label="Change language"
            >
                <Languages size={18} />
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                    {currentLang.toUpperCase()}
                </span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 py-2 w-32 bg-surface-elevated rounded-lg shadow-xl border border-surface-border z-50"
                        style={{
                            position: 'absolute',
                            right: 0,
                            marginTop: '0.5rem',
                            width: '8rem',
                            backgroundColor: 'var(--color-surface-elevated)',
                            borderRadius: '0.5rem',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                            border: '1px solid var(--color-surface-border)',
                            zIndex: 50,
                            padding: '0.5rem 0',
                            top: '100%'
                        }}
                    >
                        <button
                            onClick={() => toggleLanguage('en')}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-surface-hover transition-colors ${currentLang === 'en' ? 'text-primary font-medium' : 'text-text-secondary'}`}
                            style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '0.5rem 1rem',
                                fontSize: '0.875rem',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                color: currentLang === 'en' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                fontWeight: currentLang === 'en' ? 600 : 400,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span>🇬🇧</span> English
                        </button>
                        <button
                            onClick={() => toggleLanguage('id')}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-surface-hover transition-colors ${currentLang === 'id' ? 'text-primary font-medium' : 'text-text-secondary'}`}
                            style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '0.5rem 1rem',
                                fontSize: '0.875rem',
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                color: currentLang === 'id' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                fontWeight: currentLang === 'id' ? 600 : 400,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span>🇮🇩</span> Indonesia
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
