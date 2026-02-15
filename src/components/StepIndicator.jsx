import { motion } from 'framer-motion';
import { Search, Database, BarChart3, FileText, Sparkles, Check } from 'lucide-react';

const iconMap = { Search, Database, BarChart3, FileText, Sparkles };

export default function StepIndicator({ steps, currentStep, completedSteps }) {
    return (
        <div className="step-indicator" role="progressbar" aria-label="Research workflow progress" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={steps.length}>
            <div className="step-indicator__track">
                {steps.map((step, idx) => {
                    const Icon = iconMap[step.icon] || Search;
                    const isCompleted = completedSteps.includes(idx);
                    const isCurrent = idx === currentStep;
                    const isPending = !isCompleted && !isCurrent;

                    return (
                        <div key={step.id} className="step-indicator__step-wrapper">
                            <motion.div
                                className={`step-indicator__step ${isCompleted ? 'step-indicator__step--completed' : ''} ${isCurrent ? 'step-indicator__step--current' : ''} ${isPending ? 'step-indicator__step--pending' : ''}`}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <div className="step-indicator__circle">
                                    {isCompleted ? (
                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
                                            <Check size={16} />
                                        </motion.div>
                                    ) : (
                                        <Icon size={16} />
                                    )}
                                    {isCurrent && (
                                        <motion.div
                                            className="step-indicator__pulse"
                                            animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                        />
                                    )}
                                </div>
                                <span className="step-indicator__label">{step.title}</span>
                            </motion.div>
                            {idx < steps.length - 1 && (
                                <div className={`step-indicator__connector ${isCompleted ? 'step-indicator__connector--completed' : ''}`}>
                                    {isCompleted && (
                                        <motion.div
                                            className="step-indicator__connector-fill"
                                            initial={{ scaleX: 0 }}
                                            animate={{ scaleX: 1 }}
                                            transition={{ duration: 0.5 }}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
