import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchBackendStatus } from '../services/api';

/**
 * React hook providing the current model backend configuration.
 * Polls /api/status periodically and exposes the active provider state.
 *
 * Returns:
 * - provider: 'gemini' | 'openai' | 'ollama' | 'simulation'
 * - model: model name string
 * - isSimulation: true when running mock responses
 * - isFallback: true when live model failed and auto-fell back
 * - ollamaAvailable: boolean
 * - backendReachable: boolean
 * - isLoading: boolean
 * - error: string | null
 * - refresh(): force re-check
 */
export function useModelConfig() {
    const [status, setStatus] = useState({
        provider: 'simulation',
        model: 'simulation (mock)',
        isSimulation: true,
        isFallback: false,
        ollamaAvailable: false,
        backendReachable: false,
        isLoading: true,
        error: null,
    });

    const intervalRef = useRef(null);

    const refresh = useCallback(async () => {
        try {
            const data = await fetchBackendStatus();
            setStatus(prev => ({
                ...prev,
                ...data,
                backendReachable: data.backendReachable !== false,
                isLoading: false,
                error: null,
            }));
        } catch (error) {
            setStatus(prev => ({
                ...prev,
                isSimulation: true,
                backendReachable: false,
                isLoading: false,
                error: error.message,
            }));
        }
    }, []);

    useEffect(() => {
        refresh();
        // Poll every 30 seconds
        intervalRef.current = setInterval(refresh, 30000);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [refresh]);

    return { ...status, refresh };
}
