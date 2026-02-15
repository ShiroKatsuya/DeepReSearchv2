/**
 * DeepReSearch API Service
 * Communicates with the node-DeepResearch backend.
 * In development, Vite proxies /v1, /api, /health to localhost:3000.
 */

const API_BASE = '';  // empty = same origin (Vite proxy handles it)

/**
 * Fetch backend status — which model provider is active, simulation mode, etc.
 */
export async function fetchBackendStatus() {
    try {
        const res = await fetch(`${API_BASE}/api/status`);
        if (!res.ok) throw new Error(`Backend status check failed: ${res.status}`);
        return await res.json();
    } catch (error) {
        // Backend unreachable — treat as simulation mode
        return {
            provider: 'simulation',
            model: 'simulation (mock)',
            isSimulation: true,
            isFallback: false,
            ollamaAvailable: false,
            backendReachable: false,
        };
    }
}

/**
 * Check Ollama runtime availability
 */
export async function checkOllamaHealth() {
    try {
        const res = await fetch(`${API_BASE}/health/ollama`);
        if (!res.ok) return { available: false };
        return await res.json();
    } catch {
        return { available: false, error: 'Unable to reach backend' };
    }
}

/**
 * Start a deep research query against the live backend.
 * Streams SSE chunks for thinking progress + final answer.
 *
 * @param {string} query - The research query
 * @param {object} callbacks - { onThink, onSearch, onVisit, onPhase, onAnswer, onError, onDone }
 * @param {AbortSignal} signal - Optional abort signal
 * @returns {Promise<void>}
 */
export async function startDeepResearch(query, callbacks = {}, signal = null) {
    const { onThink, onSearch, onVisit, onPhase, onAnswer, onError, onDone } = callbacks;

    try {
        const response = await fetch(`${API_BASE}/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'jina-deepsearch-v1',
                messages: [{ role: 'user', content: query }],
                stream: true,
                reasoning_effort: 'medium',
            }),
            signal,
        });

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.error || `Backend error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let thinkingContent = '';
        let isThinking = true;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (!line.startsWith('data: ')) continue;
                const jsonStr = line.slice(6).trim();
                if (jsonStr === '[DONE]') continue;

                try {
                    const chunk = JSON.parse(jsonStr);
                    const choice = chunk.choices?.[0];
                    if (!choice) continue;

                    const delta = choice.delta;
                    const finishReason = choice.finish_reason;

                    // Simulation-compatible phase payload (0..4)
                    if (typeof delta?.phase === 'number' && delta?.payload !== undefined) {
                        if (delta.phase === 0) {
                            console.log('Phase 0 received:', delta.payload);
                        }
                        onPhase?.(delta.phase, delta.payload);
                        continue;
                    }

                    // Visited URL event
                    if (delta?.url) {
                        onVisit?.(delta.url);
                        continue;
                    }

                    // Search query event
                    if (delta?.query) {
                        onSearch?.(delta.query);
                        continue;
                    }

                    // End of thinking phase
                    if (finishReason === 'thinking_end') {
                        isThinking = false;
                        continue;
                    }

                    // Final answer
                    if (finishReason === 'stop' && (delta?.content !== undefined || delta?.unifiedResult !== undefined)) {
                        onAnswer?.({
                            content: delta.content ?? '',
                            annotations: delta.annotations || [],
                            unifiedResult: delta.unifiedResult,
                            usage: chunk.usage,
                            visitedURLs: chunk.visitedURLs || [],
                            readURLs: chunk.readURLs || [],
                            numURLs: chunk.numURLs || 0,
                        });
                        continue;
                    }

                    // Error chunk
                    if (finishReason === 'error') {
                        onError?.(delta?.content || 'Unknown backend error');
                        continue;
                    }

                    // Thinking content
                    if (isThinking && delta?.content) {
                        // Filter out <think> tags
                        const content = delta.content
                            .replace(/<\/?think>/g, '')
                            .trim();
                        if (content) {
                            thinkingContent += content + ' ';
                            onThink?.(content, thinkingContent);
                        }
                    }
                } catch (parseErr) {
                    // Skip malformed chunks
                    console.warn('Failed to parse SSE chunk:', parseErr);
                }
            }
        }

        onDone?.();
    } catch (error) {
        if (error.name === 'AbortError') {
            onDone?.();
            return;
        }
        onError?.(error.message || 'Failed to connect to backend');
    }
}
