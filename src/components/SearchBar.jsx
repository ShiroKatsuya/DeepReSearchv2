import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
// import { medicalQueries } from '../data/medicalQueries'; // Removed in favor of translated examples

export default function SearchBar({ onSearch, isSearching }) {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const inputRef = useRef(null);
    const suggestionsRef = useRef(null);

    // Get examples from translation
    const examples = [
        t('search.example_1'),
        t('search.example_2'),
        t('search.example_3'),
        t('search.example_4')
    ];

    const filteredSuggestions = query.length > 0
        ? examples.filter(q => q.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
        : examples;

    useEffect(() => {
        const interval = setInterval(() => {
            setPlaceholderIndex(prev => (prev + 1) % examples.length);
        }, 4000);
        return () => clearInterval(interval);
    }, [examples.length]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSubmit = (e) => {
        e?.preventDefault();
        if (query.trim() && !isSearching) {
            setShowSuggestions(false);
            onSearch(query.trim());
        }
    };

    const handleSuggestionClick = (suggestion) => {
        setQuery(suggestion);
        setShowSuggestions(false);
        onSearch(suggestion);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setShowSuggestions(false);
            setSelectedIndex(-1);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => Math.min(prev + 1, filteredSuggestions.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => Math.max(prev - 1, -1));
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            handleSuggestionClick(filteredSuggestions[selectedIndex]);
        }
    };

    return (
        <div className="search-bar-container" ref={suggestionsRef}>
            <form onSubmit={handleSubmit} className="search-bar" role="search" aria-label="Medical research search">
                <div className="search-bar__icon">
                    <Search size={20} />
                </div>
                <input
                    ref={inputRef}
                    type="text"
                    className="search-bar__input"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSuggestions(true);
                        setSelectedIndex(-1);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={examples[placeholderIndex]}
                    aria-label={t('search.placeholder')}
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    aria-controls="search-suggestions"
                    disabled={isSearching}
                />
                {query && (
                    <button
                        type="button"
                        className="search-bar__clear"
                        onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                        aria-label="Clear search"
                    >
                        <X size={16} />
                    </button>
                )}
                <motion.button
                    type="submit"
                    className="search-bar__submit"
                    disabled={!query.trim() || isSearching}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    aria-label={t('search.button')}
                >
                    {isSearching ? (
                        <div className="search-bar__spinner" />
                    ) : (
                        <>
                            <span>{t('search.button')}</span>
                            <ArrowRight size={16} />
                        </>
                    )}
                </motion.button>
            </form>

            <AnimatePresence>
                {showSuggestions && filteredSuggestions.length > 0 && !isSearching && (
                    <motion.ul
                        id="search-suggestions"
                        className="search-suggestions"
                        role="listbox"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {filteredSuggestions.map((suggestion, idx) => (
                            <motion.li
                                key={suggestion}
                                className={`search-suggestions__item ${idx === selectedIndex ? 'search-suggestions__item--selected' : ''}`}
                                role="option"
                                aria-selected={idx === selectedIndex}
                                onClick={() => handleSuggestionClick(suggestion)}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.04 }}
                            >
                                <Search size={14} className="search-suggestions__icon" />
                                <span>{suggestion}</span>
                            </motion.li>
                        ))}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    );
}
