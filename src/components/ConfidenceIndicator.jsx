import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getConfidenceColor, getConfidenceLabel } from '../utils/helpers';

export default function ConfidenceIndicator({ score, size = 120 }) {
    const { t } = useTranslation();
    const [displayScore, setDisplayScore] = useState(0);
    const radius = (size - 12) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (displayScore / 100) * circumference;
    const color = getConfidenceColor(displayScore);
    const labelKey = getConfidenceLabel(score);
    const label = t(`confidence.${labelKey}`);

    useEffect(() => {
        let frame;
        const start = performance.now();
        const duration = 1500;

        const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayScore(Math.round(eased * score));

            if (progress < 1) {
                frame = requestAnimationFrame(animate);
            }
        };

        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [score]);

    return (
        <div className="confidence-indicator" aria-label={`Confidence: ${score}% - ${label}`}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="confidence-indicator__svg">
                {/* Background track */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--color-border)"
                    strokeWidth="6"
                    opacity="0.3"
                />
                {/* Animated fill */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
                />
                {/* Glow dot at tip */}
                <circle
                    cx={size / 2}
                    cy={6}
                    r="4"
                    fill={color}
                    opacity={displayScore > 0 ? 0.8 : 0}
                    transform={`rotate(${(displayScore / 100) * 360 - 90} ${size / 2} ${size / 2})`}
                    style={{ filter: `drop-shadow(0 0 4px ${color})` }}
                />
            </svg>
            <div className="confidence-indicator__center">
                <span className="confidence-indicator__value" style={{ color }}>{displayScore}%</span>
                <span className="confidence-indicator__label">{label}</span>
            </div>
        </div>
    );
}
