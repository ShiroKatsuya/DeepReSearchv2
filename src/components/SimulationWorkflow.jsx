import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search, Database, BarChart3, FileText, Sparkles, Tag, ArrowUpDown, Loader2 } from 'lucide-react';
import StepIndicator from './StepIndicator';
import { workflowSteps } from '../data/simulationData';
import { SimulationEngine } from '../utils/simulationEngine';

export default function SimulationWorkflow({ simulationData, onComplete, isLive = false, liveSteps = [], liveStepData = {}, liveStepPhase = 0 }) {
    const { t } = useTranslation();
    const [currentStep, setCurrentStep] = useState(-1);
    const [completedSteps, setCompletedSteps] = useState([]);
    const [stepData, setStepData] = useState(null);
    const [progress, setProgress] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const engineRef = useRef(null);
    const containerRef = useRef(null);
    const liveEndRef = useRef(null);

    // Create translated steps array
    const translatedSteps = workflowSteps.map((step, i) => ({
        ...step,
        title: t(`simulation.steps.${i}.title`)
    }));

    // Update: workflowSteps in simulationData.js probably has defaults.
    // I should override the text passed to StepIndicator.

    const handleStepChange = useCallback(({ stepIndex, step, status, data, progress: p }) => {
        setCurrentStep(stepIndex);
        setStepData(data);
        setProgress(p);
        if (status === 'completed') {
            setCompletedSteps(prev => [...new Set([...prev, stepIndex])]);
        }
    }, []);

    const handleComplete = useCallback((data) => {
        setIsRunning(false);
        setTimeout(() => onComplete(data), 500);
    }, [onComplete]);

    useEffect(() => {
        if (!isLive && simulationData && !isRunning) {
            setIsRunning(true);
            setCompletedSteps([]);
            setCurrentStep(0);
            engineRef.current = new SimulationEngine(handleStepChange, handleComplete);
            engineRef.current.run(simulationData);
        }
        return () => {
            if (engineRef.current) engineRef.current.stop();
        };
    }, [simulationData, isLive]);

    // Auto-scroll live steps
    useEffect(() => {
        if (isLive && liveEndRef.current) {
            liveEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [liveSteps, isLive]);

    // Live streaming view
    if (isLive) {
        return (
            <motion.section
                ref={containerRef}
                className="simulation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                aria-label="Live deep research in progress"
                role="status"
            >
                <div className="simulation__header">
                    <motion.h2
                        className="simulation__title"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Loader2 size={22} className="spin" />
                        {liveStepData[0] != null ? t('simulation.progress_title') : t('simulation.live_title')}
                        <span style={{
                            display: 'inline-block',
                            marginLeft: '8px',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            background: '#10b981',
                            color: 'white',
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                        }}>
                            {t('simulation.live_badge')}
                        </span>
                    </motion.h2>
                    {liveStepData[0]?.originalQuery && (
                        <p className="simulation__query">
                            {t('simulation.analyzing')} <em>"{liveStepData[0].originalQuery}"</em>
                        </p>
                    )}
                </div>

                <StepIndicator
                    steps={translatedSteps}
                    currentStep={liveStepPhase}
                    completedSteps={Array.from({ length: liveStepPhase }, (_, i) => i)}
                />

                <div className="simulation__workspace" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                    {liveStepData[liveStepPhase] != null ? (
                        <div style={{ padding: '16px' }}>
                            <AnimatePresence mode="wait">
                                {liveStepPhase === 0 && <QueryAnalysisView key="live-step0" data={liveStepData[0]} progress={100} />}
                                {liveStepPhase === 1 && <SemanticRetrievalView key="live-step1" data={liveStepData[1]} progress={100} />}
                                {liveStepPhase === 2 && <RelevanceRankingView key="live-step2" data={liveStepData[2]} progress={100} />}
                                {liveStepPhase === 3 && <EvidenceExtractionView key="live-step3" data={liveStepData[3]} progress={100} />}
                                {liveStepPhase === 4 && <SynthesisView key="live-step4" data={liveStepData[4]} progress={100} />}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px' }}>
                            {liveSteps.map((step, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.2 }}
                                    style={{
                                        padding: '10px 14px',
                                        borderRadius: '8px',
                                        background: 'var(--color-surface-elevated)',
                                        border: '1px solid var(--color-border)',
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    {step.type === 'thinking' && (
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                            <Sparkles size={14} style={{ color: '#8b5cf6', flexShrink: 0, marginTop: '2px' }} />
                                            <span style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                                                {step.content}
                                            </span>
                                        </div>
                                    )}
                                    {step.type === 'search' && (
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <Search size={14} style={{ color: '#3b82f6', flexShrink: 0 }} />
                                            <span style={{ color: '#3b82f6', fontWeight: 500 }}>
                                                {t('simulation.searching')} {step.query}
                                            </span>
                                        </div>
                                    )}
                                    {step.type === 'visit' && (
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <FileText size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                                            <span style={{ color: '#10b981' }}>
                                                {t('simulation.reading')}{' '}
                                                <a href={step.url} target="_blank" rel="noopener noreferrer" style={{ color: '#10b981', textDecoration: 'underline' }}>
                                                    {(() => { try { return new URL(step.url).hostname; } catch { return step.url || ''; } })()}
                                                </a>
                                            </span>
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                            {liveSteps.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                                    <Loader2 size={24} className="spin" />
                                    <p style={{ marginTop: '8px' }}>{t('simulation.connecting')}</p>
                                </div>
                            )}
                            <div ref={liveEndRef} />
                        </div>
                    )}
                </div>

                {/* Animated progress indicator */}
                <div className="simulation__progress">
                    <motion.div
                        className="simulation__progress-fill"
                        animate={{ width: `${((liveStepPhase + (liveSteps.length > 0 ? 0.5 : 0)) / workflowSteps.length) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </motion.section>
        );
    }

    // Simulation mode (existing behavior)
    return (
        <motion.section
            ref={containerRef}
            className="simulation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            aria-label="Research simulation in progress"
            role="status"
        >
            <div className="simulation__header">
                <motion.h2
                    className="simulation__title"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Loader2 size={22} className={isRunning ? 'spin' : ''} />
                    {t('simulation.progress_title')}
                </motion.h2>
                <p className="simulation__query">
                    {t('simulation.analyzing')} <em>"{simulationData?.queryAnalysis?.originalQuery}"</em>
                </p>
            </div>

            <StepIndicator
                steps={translatedSteps}
                currentStep={currentStep}
                completedSteps={completedSteps}
            />

            <div className="simulation__workspace">
                <AnimatePresence mode="wait">
                    {currentStep === 0 && stepData && (
                        <QueryAnalysisView key="step0" data={stepData} progress={progress} />
                    )}
                    {currentStep === 1 && stepData && (
                        <SemanticRetrievalView key="step1" data={stepData} progress={progress} />
                    )}
                    {currentStep === 2 && stepData && (
                        <RelevanceRankingView key="step2" data={stepData} progress={progress} />
                    )}
                    {currentStep === 3 && stepData && (
                        <EvidenceExtractionView key="step3" data={stepData} progress={progress} />
                    )}
                    {currentStep === 4 && stepData && (
                        <SynthesisView key="step4" data={stepData} progress={progress} />
                    )}
                </AnimatePresence>
            </div>

            {/* Global progress bar */}
            <div className="simulation__progress">
                <motion.div
                    className="simulation__progress-fill"
                    animate={{
                        width: `${((completedSteps.length + (progress / 100)) / workflowSteps.length) * 100}%`
                    }}
                    transition={{ duration: 0.3 }}
                />
            </div>
        </motion.section>
    );
}

function QueryAnalysisView({ data, progress }) {
    const { t } = useTranslation();
    return (
        <motion.div
            className="sim-step"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
        >
            <div className="sim-step__header">
                <Search size={20} />
                <h3>{t('simulation.steps.0.title')}</h3>
            </div>
            <div className="sim-step__content">
                <div className="sim-step__concepts">
                    <p className="sim-step__label">{t('simulation.steps.0.concepts')}</p>
                    <div className="sim-step__tags">
                        {data.medicalConcepts?.map((concept, i) => (
                            <motion.span
                                key={i}
                                className="sim-step__tag"
                                style={{ borderColor: concept.color, color: concept.color, backgroundColor: `${concept.color}10` }}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.15 }}
                            >
                                <Tag size={12} />
                                {concept.term}
                                <span className="sim-step__tag-type">{concept.type}</span>
                            </motion.span>
                        ))}
                    </div>
                </div>
                <div className="sim-step__expansion">
                    <p className="sim-step__label">{t('simulation.steps.0.terms')}</p>
                    <div className="sim-step__terms">
                        {data.expandedTerms?.map((term, i) => (
                            <motion.span
                                key={i}
                                className="sim-step__term"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                            >
                                {term}
                            </motion.span>
                        ))}
                    </div>
                </div>
                <motion.p
                    className="sim-step__strategy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: progress > 50 ? 1 : 0 }}
                >
                    <Database size={14} /> {data.searchStrategy}
                </motion.p>
            </div>
        </motion.div>
    );
}

function SemanticRetrievalView({ data, progress }) {
    const { t } = useTranslation();
    return (
        <motion.div
            className="sim-step"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
        >
            <div className="sim-step__header">
                <Database size={20} />
                <h3>{t('simulation.steps.1.title')}</h3>
            </div>
            <div className="sim-step__content">
                <div className="sim-step__databases">
                    {data.databases?.map((db, i) => (
                        <motion.div
                            key={i}
                            className="sim-step__db-card"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.2 }}
                        >
                            <Database size={16} />
                            <span>{db}</span>
                            <motion.div
                                className="sim-step__db-status"
                                animate={{ opacity: [0.3, 1, 0.3] }}
                                transition={{ duration: 1.5, repeat: progress < 90 ? Infinity : 0 }}
                            >
                                {progress > 80 ? t('simulation.steps.1.retrieved') : t('simulation.steps.1.searching')}
                            </motion.div>
                        </motion.div>
                    ))}
                </div>
                <div className="sim-step__retrieval-stats">
                    <motion.div
                        className="sim-step__stat"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5, type: 'spring' }}
                    >
                        <span className="sim-step__stat-number">
                            {Math.round((progress / 100) * data.totalSearched).toLocaleString()}
                        </span>
                        <span className="sim-step__stat-label">{t('simulation.steps.1.scanned')}</span>
                    </motion.div>
                    <motion.div
                        className="sim-step__stat"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.7, type: 'spring' }}
                    >
                        <span className="sim-step__stat-number">{data.documents?.length || 0}</span>
                        <span className="sim-step__stat-label">{t('simulation.steps.1.found')}</span>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}

function RelevanceRankingView({ data, progress }) {
    const { t } = useTranslation();
    return (
        <motion.div
            className="sim-step"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
        >
            <div className="sim-step__header">
                <BarChart3 size={20} />
                <h3>{t('simulation.steps.2.title')}</h3>
            </div>
            <div className="sim-step__content">
                <div className="sim-step__ranking">
                    {data.rankedDocuments?.map((doc, i) => (
                        <motion.div
                            key={doc.id}
                            className="sim-step__rank-item"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.15 }}
                        >
                            <span className="sim-step__rank-pos">#{i + 1}</span>
                            <div className="sim-step__rank-info">
                                <span className="sim-step__rank-title">{doc.title?.slice(0, 60)}{(doc.title?.length ?? 0) > 60 ? '...' : ''}</span>
                                <span className="sim-step__rank-journal">{[doc.journal, doc.year].filter(Boolean).join(', ') || doc.url || ''}</span>
                            </div>
                            <div className="sim-step__rank-bar-container">
                                <motion.div
                                    className="sim-step__rank-bar"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.round(doc.relevanceScore * 100)}%` }}
                                    transition={{ delay: i * 0.15 + 0.3, duration: 0.8 }}
                                    style={{
                                        backgroundColor: doc.relevanceScore > 0.85 ? '#10b981' :
                                            doc.relevanceScore > 0.7 ? '#f59e0b' : '#ef4444'
                                    }}
                                />
                            </div>
                            <span className="sim-step__rank-score">{Math.round(doc.relevanceScore * 100)}%</span>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}

function EvidenceExtractionView({ data, progress }) {
    const { t } = useTranslation();
    return (
        <motion.div
            className="sim-step"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
        >
            <div className="sim-step__header">
                <FileText size={20} />
                <h3>{t('simulation.steps.3.title')}</h3>
            </div>
            <div className="sim-step__content">
                <div className="sim-step__evidence-list">
                    {data.extractedFindings?.map((finding, i) => (
                        <motion.div
                            key={i}
                            className="sim-step__evidence-item"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.2 }}
                        >
                            <span className="sim-step__evidence-bullet">●</span>
                            <span>{finding}</span>
                        </motion.div>
                    ))}
                </div>
                {progress > 60 && (
                    <motion.div
                        className="sim-step__evidence-docs"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <p className="sim-step__label">
                            {t('simulation.steps.3.extracted', { count: data.documents?.length })}
                        </p>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}

function SynthesisView({ data, progress }) {
    const { t } = useTranslation();
    return (
        <motion.div
            className="sim-step"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
        >
            <div className="sim-step__header">
                <Sparkles size={20} />
                <h3>{t('simulation.steps.4.title')}</h3>
            </div>
            <div className="sim-step__content">
                <motion.div
                    className="sim-step__synthesis-preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: progress > 30 ? 1 : 0.3 }}
                >
                    <div className="sim-step__typing-indicator">
                        <span /><span /><span />
                    </div>
                    <p className="sim-step__synthesis-text">
                        {progress > 50 ? data.summary?.slice(0, Math.floor((progress / 100) * data.summary.length)) : t('simulation.steps.4.generating')}
                    </p>
                </motion.div>
            </div>
        </motion.div>
    );
}
