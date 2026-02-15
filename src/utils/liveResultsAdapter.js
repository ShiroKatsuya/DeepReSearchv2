/**
 * Returns simulation-compatible results from the live backend answer.
 * Prefers unifiedResult when present (new backend); otherwise adapts content + annotations.
 *
 * @param {object} liveAnswer - Raw response from startDeepResearch onAnswer
 * @param {object} [liveAnswer.unifiedResult] - Backend-provided { synthesis, retrievedDocuments }
 * @param {string} [liveAnswer.content] - Markdown answer content
 * @param {Array} [liveAnswer.annotations] - URL citations
 * @returns {object} Unified format: { synthesis, retrievedDocuments }
 */
export function getResultsFromAnswer(liveAnswer) {
    const unified = liveAnswer?.unifiedResult;
    if (unified?.synthesis && Array.isArray(unified?.retrievedDocuments)) {
        return {
            synthesis: unified.synthesis,
            retrievedDocuments: unified.retrievedDocuments,
        };
    }
    return adaptLiveResultsToSimulation(liveAnswer);
}

/**
 * Transforms live backend response into the simulation-compatible unified format
 * expected by ResultsPanel and SourceCard.
 *
 * @param {object} liveAnswer - Raw response from startDeepResearch onAnswer
 * @param {string} [liveAnswer.content] - Markdown answer content
 * @param {Array} [liveAnswer.annotations] - URL citations
 * @param {number} [liveAnswer.confidence] - Optional confidence 0-1
 * @returns {object} Unified format: { synthesis, retrievedDocuments }
 */
export function adaptLiveResultsToSimulation(liveAnswer) {
    const content = liveAnswer?.content ?? '';
    const annotations = liveAnswer?.annotations ?? [];
    const confidence = liveAnswer?.confidence ?? 0.92;

    // Map annotations to retrievedDocuments (SourceCard-compatible)
    const retrievedDocuments = annotations.map((ann, idx) => {
        const uc = ann?.url_citation ?? {};
        const title = uc.title || uc.url || 'Source';
        const url = uc.url || '#';
        const excerpt = uc.exactQuote || '';

        return {
            id: `live-doc-${idx}`,
            title,
            url,
            authors: [],
            journal: undefined,
            year: undefined,
            volume: undefined,
            pages: undefined,
            doi: undefined,
            pmid: undefined,
            evidenceType: 'web',
            relevanceScore: 0.85,
            excerpt: excerpt || title,
            highlightTerms: [],
        };
    });

    // Extract keyFindings from markdown: bullet points (- or *), numbered lists, or first 3 sentences
    const keyFindings = extractKeyFindings(content);

    // When content is empty but we have citations, build a minimal summary so the UI never shows a blank summary
    let summary = (content || '').trim();
    if (!summary && annotations.length > 0) {
        const parts = annotations.slice(0, 5).map((ann) => {
            const uc = ann?.url_citation ?? {};
            const title = (uc.title || uc.url || 'Source').trim();
            const quote = (uc.exactQuote || '').trim().slice(0, 80);
            return quote ? `"${quote}…" (${title})` : title;
        });
        summary = `Based on cited sources: ${parts.join('; ')}.`;
    }

    // Build synthesis object (summary never null/undefined)
    const synthesis = {
        summary: summary || '',
        confidence: Math.round(confidence * 100),
        evidenceLevel: 'Based on web sources and cited references',
        keyFindings,
        limitations: undefined,
    };

    return { synthesis, retrievedDocuments };
}

/**
 * Extract key findings from markdown content.
 * Prefers bullet points (- or *) or numbered lists; falls back to first 3 sentences.
 *
 * @param {string} markdown - Raw markdown text
 * @returns {string[]} Array of finding strings
 */
function extractKeyFindings(markdown) {
    if (!markdown?.trim()) return [];

    const lines = markdown.split(/\n/).map((l) => l.trim()).filter(Boolean);

    // Try bullet points: - item, * item, or • item
    const bulletItems = lines
        .filter((line) => /^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line))
        .map((line) => line.replace(/^[-*•]\s+/, '').replace(/^\d+\.\s+/, '').trim())
        .filter((s) => s.length > 10);

    if (bulletItems.length > 0) {
        return bulletItems.slice(0, 10); // cap at 10
    }

    // Fallback: first 3 sentences
    const sentences = markdown
        .replace(/\n/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 15);

    return sentences.slice(0, 3);
}
