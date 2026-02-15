import { workflowSteps } from '../data/simulationData';

/** Relevance score threshold (0–1). When all docs exceed this, skip remaining ranking duration. */
const RELEVANCE_THRESHOLD = 0.20;

export class SimulationEngine {
    constructor(onStepChange, onComplete) {
        this.onStepChange = onStepChange;
        this.onComplete = onComplete;
        this.currentStep = 0;
        this.isRunning = false;
        this.abortController = null;
    }

    async run(simulationData) {
        this.isRunning = true;
        this.abortController = new AbortController();

        try {
            for (let i = 0; i < workflowSteps.length; i++) {
                if (!this.isRunning) break;

                this.currentStep = i;
                const step = workflowSteps[i];

                this.onStepChange({
                    stepIndex: i,
                    step,
                    status: 'running',
                    data: this.getStepData(i, simulationData),
                    progress: 0
                });

                // Animate progress
                const progressInterval = 50;
                const progressSteps = step.duration / progressInterval;
                const stepData = this.getStepData(i, simulationData);

                // Step 2 (Relevance Ranking): when all documents exceed 20% threshold, proceed immediately
                const shouldSkipRemaining = i === 2 && Array.isArray(stepData?.rankedDocuments) &&
                    stepData.rankedDocuments.length > 0 &&
                    stepData.rankedDocuments.every((doc) => {
                        const score = doc.relevanceScore ?? doc.relevance;
                        return typeof score === 'number' && score >= RELEVANCE_THRESHOLD;
                    });

                for (let p = 0; p <= progressSteps; p++) {
                    if (!this.isRunning) break;
                    if (shouldSkipRemaining && p > 1) {
                        // Show 100% and proceed immediately to next step
                        this.onStepChange({ stepIndex: i, step, status: 'running', data: stepData, progress: 100 });
                        break;
                    }
                    await this.delay(progressInterval);
                    this.onStepChange({
                        stepIndex: i,
                        step,
                        status: 'running',
                        data: stepData,
                        progress: Math.min((p / progressSteps) * 100, 100)
                    });
                }

                this.onStepChange({
                    stepIndex: i,
                    step,
                    status: 'completed',
                    data: this.getStepData(i, simulationData),
                    progress: 100
                });
            }

            if (this.isRunning) {
                this.onComplete(simulationData);
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Simulation error:', err);
            }
        }

        this.isRunning = false;
    }

    getStepData(stepIndex, simulationData) {
        switch (stepIndex) {
            case 0:
                return simulationData.queryAnalysis;
            case 1:
                return {
                    documents: simulationData.retrievedDocuments,
                    totalSearched: 12847,
                    databases: ['PubMed', 'Cochrane Library', 'ClinicalTrials.gov', 'EMBASE']
                };
            case 2:
                return {
                    rankedDocuments: simulationData.retrievedDocuments
                        .sort((a, b) => b.relevanceScore - a.relevanceScore)
                };
            case 3:
                return {
                    documents: simulationData.retrievedDocuments,
                    extractedFindings: simulationData.synthesis.keyFindings
                };
            case 4:
                return simulationData.synthesis;
            default:
                return null;
        }
    }

    stop() {
        this.isRunning = false;
        if (this.abortController) {
            this.abortController.abort();
        }
    }

    delay(ms) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(resolve, ms);
            if (this.abortController) {
                this.abortController.signal.addEventListener('abort', () => {
                    clearTimeout(timer);
                    reject(new DOMException('Aborted', 'AbortError'));
                });
            }
        });
    }
}
