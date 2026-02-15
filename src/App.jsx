import { useState, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SimulationWorkflow from './components/SimulationWorkflow';
import ResultsPanel from './components/ResultsPanel';
import FeatureSection from './components/FeatureSection';
import Footer from './components/Footer';

import { getSimulationForQuery } from './data/simulationData';
import { useModelConfig } from './hooks/useModelConfig';
import { startDeepResearch } from './services/api';
import './App.css';

export default function App() {
    const [darkMode, setDarkMode] = useState(true);
    const [searchState, setSearchState] = useState('idle'); // idle | searching | streaming | complete
    const [simulationData, setSimulationData] = useState(null);
    const [results, setResults] = useState(null);
    const [liveSteps, setLiveSteps] = useState([]);
    const abortRef = useRef(null);

    const modelConfig = useModelConfig();

    const handleSearch = useCallback(async (query) => {
        if (!query.trim()) return;

        // Reset state
        setSearchState('searching');
        setResults(null);
        setLiveSteps([]);

        const useSimulation = modelConfig.isSimulation || !modelConfig.backendReachable;

        if (useSimulation) {
            // Use existing simulation path
            const data = getSimulationForQuery(query);
            setSimulationData(data);
        } else {
            // Live backend streaming
            setSearchState('streaming');
            setSimulationData(null);

            const abortController = new AbortController();
            abortRef.current = abortController;

            await startDeepResearch(query, {
                onThink: (content, fullThinking) => {
                    setLiveSteps(prev => {
                        const last = prev[prev.length - 1];
                        if (last && last.type === 'thinking') {
                            return [...prev.slice(0, -1), { ...last, content: fullThinking }];
                        }
                        return [...prev, { type: 'thinking', content, timestamp: Date.now() }];
                    });
                },
                onSearch: (query) => {
                    setLiveSteps(prev => [...prev, { type: 'search', query, timestamp: Date.now() }]);
                },
                onVisit: (url) => {
                    setLiveSteps(prev => [...prev, { type: 'visit', url, timestamp: Date.now() }]);
                },
                onAnswer: (answer) => {
                    setResults({
                        answer: answer.content,
                        confidence: 0.92,
                        sources: (answer.annotations || []).map(a => ({
                            title: a.url_citation?.title || a.url_citation?.url || 'Source',
                            url: a.url_citation?.url || '#',
                            snippet: '',
                            type: 'web',
                        })),
                        usage: answer.usage,
                        visitedURLs: answer.visitedURLs,
                        readURLs: answer.readURLs,
                    });
                    setSearchState('complete');
                },
                onError: (error) => {
                    console.error('Research error:', error);
                    // Fallback to simulation on error
                    const data = getSimulationForQuery(query);
                    setSimulationData(data);
                    setSearchState('searching');
                },
                onDone: () => {
                    if (searchState !== 'complete') {
                        setSearchState('complete');
                    }
                },
            }, abortController.signal);
        }
    }, [modelConfig.isSimulation, modelConfig.backendReachable]);

    const handleSimulationComplete = useCallback((completedResults) => {
        setResults(completedResults);
        setSearchState('complete');
    }, []);

    const handleNewSearch = useCallback(() => {
        if (abortRef.current) {
            abortRef.current.abort();
            abortRef.current = null;
        }
        setSearchState('idle');
        setSimulationData(null);
        setResults(null);
        setLiveSteps([]);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        if (darkMode) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.remove('dark');
            root.classList.add('light');
        }
    }, [darkMode]);

    return (
        <div className="app">
            <Navbar darkMode={darkMode} setDarkMode={setDarkMode} modelConfig={modelConfig} />

            <main className="main">
                <AnimatePresence mode="wait">
                    {searchState === 'idle' && (
                        <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <Hero
                                onSearch={handleSearch}
                                isSearching={searchState === 'searching' || searchState === 'streaming'}
                            />
                            <FeatureSection />
                        </motion.div>
                    )}

                    {(searchState === 'searching' || searchState === 'streaming') && (
                        <motion.div key="workflow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <SimulationWorkflow
                                simulationData={simulationData}
                                onComplete={handleSimulationComplete}
                                isLive={searchState === 'streaming'}
                                liveSteps={liveSteps}
                            />
                        </motion.div>
                    )}

                    {searchState === 'complete' && results && (
                        <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <ResultsPanel results={results} onNewSearch={handleNewSearch} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            <Footer />
        </div>
    );
}
