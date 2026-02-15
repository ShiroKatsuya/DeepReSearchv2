import { createHash } from 'crypto';
import {
    SimulationDocument,
    SynthesisPayload,
    UnifiedResult,
    SearchSnippet,
    AnswerAction,
    Reference,
    QueryAnalysis
} from '../types';
import { EVIDENCE_MAX_SENTENCES, EVIDENCE_MAX_SNIPPETS, EVIDENCE_LENGTH_LIMIT } from '../config';
import { getSummaryFromEvidence } from './synthesis-from-evidence';

/** Stable document ID from URL so the same document keeps the same ID across Phase 1 and Phase 2. */
export function stableDocId(url: string): string {
    const normalized = url.trim().toLowerCase();
    const hash = createHash('sha256').update(normalized).digest('hex').slice(0, 12);
    return `doc-${hash}`;
}

/** Extract bullet or numbered-list findings from markdown (same logic as frontend). */
export function extractKeyFindingsFromMarkdown(markdown: string): string[] {
    if (!markdown?.trim()) return [];
    const lines = markdown.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const bulletItems = lines
        .filter((line) => /^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line))
        .map((line) => line.replace(/^[-*•]\s+/, '').replace(/^\d+\.\s+/, '').trim())
        .filter((s) => s.length > 10);
    if (bulletItems.length > 0) return bulletItems.slice(0, EVIDENCE_MAX_SNIPPETS);
    const sentences = markdown
        .replace(/\n/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .map((s) => s.trim())
        .filter((s) => s.length > 15);
    return sentences.slice(0, EVIDENCE_MAX_SENTENCES);
}

/** Convert SearchSnippet to SimulationDocument. Uses stable URL-based ID. Prefers model-assigned scores when present. */
export function convertToSimulationDocument(snippet: SearchSnippet, index: number): SimulationDocument {
    let year: number | undefined;
    let journal: string | undefined;
    try {
        if (snippet.date) {
            const d = new Date(snippet.date);
            if (!isNaN(d.getTime())) year = d.getFullYear();
        }
        const u = new URL(snippet.url);
        journal = u.hostname.replace(/^www\./, '');
    } catch {
        // leave journal/year undefined
    }
    const boosted = snippet as { finalScore?: number; modelRelevanceScore?: number; modelConfidenceScore?: number; modelImportanceWeight?: number; modelRelevanceRationale?: string };
    const relevanceScore = boosted.modelRelevanceScore ?? (typeof boosted.finalScore === 'number' ? boosted.finalScore : 0.85);
    return {
        id: stableDocId(snippet.url),
        title: snippet.title,
        url: snippet.url,
        authors: [],
        journal,
        year,
        volume: undefined,
        pages: undefined,
        doi: undefined,
        pmid: undefined,
        evidenceType: 'web',
        relevanceScore,
        excerpt: snippet.description || snippet.title,
        highlightTerms: [],
        ...(boosted.modelConfidenceScore !== undefined && { confidenceScore: boosted.modelConfidenceScore }),
        ...(boosted.modelImportanceWeight !== undefined && { importanceWeight: boosted.modelImportanceWeight }),
        ...(boosted.modelRelevanceRationale !== undefined && boosted.modelRelevanceRationale !== '' && { relevanceRationale: boosted.modelRelevanceRationale }),
    };
}

/** Build simulation-compatible unified payload and phase payloads. */
export function buildUnifiedPayload(
    originalQuery: string,
    searchQueriesCollected: string[],
    finalStep: AnswerAction,
    allURLs: SimulationDocument[],
    searchProvider: string
): { unifiedResult: UnifiedResult; phasePayloads: unknown[] } {
    const references = (finalStep.references ?? []).filter((r): r is Reference => !!r?.url && !!r?.title);
    const expandedTerms = searchQueriesCollected.length > 0 ? [...new Set(searchQueriesCollected)] : [originalQuery, ...originalQuery.split(/\s+/).filter((w) => w.length > 4)];
    const dbDisplay = searchProvider === 'jina' ? 'PubMed, Cochrane Library, ClinicalTrials.gov' : searchProvider === 'serper' ? 'Web (Serper)' : searchProvider === 'brave' ? 'Web (Brave)' : searchProvider === 'ollama' ? 'PubMed, Cochrane Library, ClinicalTrials.gov' : 'Web';
    const queryAnalysis: QueryAnalysis = {
        originalQuery,
        medicalConcepts: [{ term: originalQuery.split(/\s+/).slice(0, 4).join(' '), type: 'Query', meshId: null, color: '#3b82f6' }],
        expandedTerms,
        searchStrategy: `Semantic and keyword search across ${dbDisplay}`,
    };

    const retrievedDocuments: SimulationDocument[] = allURLs; // Use pre-converted docs

    const answerText = (finalStep.mdAnswer ?? finalStep.answer ?? '').trim();
    const keyFindings = extractKeyFindingsFromMarkdown(finalStep.mdAnswer ?? finalStep.answer ?? '');
    const { summary } = getSummaryFromEvidence({
        answerText: finalStep.mdAnswer ?? finalStep.answer ?? '',
        keyFindings,
        documents: retrievedDocuments,
    });
    let limitations: string | undefined;
    const rawSummary = (finalStep.mdAnswer ?? finalStep.answer ?? '').trim();
    const limMatch = rawSummary.match(/(?:limitations?|considerations?)\s*[:\-]\s*([^\n]+(?:\n(?!\n)[^\n]+)*)/i);
    if (limMatch) limitations = limMatch[1].trim();

    const synthesis: SynthesisPayload = {
        summary,
        confidence: 87,
        evidenceLevel: 'Based on cited web and literature sources',
        keyFindings: keyFindings.length > 0 ? keyFindings : retrievedDocuments.slice(0, 5).map((d) => d.excerpt.slice(0, EVIDENCE_LENGTH_LIMIT) + (d.excerpt.length > EVIDENCE_LENGTH_LIMIT ? '…' : '')),
        limitations,
    };

    const unifiedResult: UnifiedResult = { queryAnalysis, synthesis, retrievedDocuments };

    const phasePayloads: unknown[] = [
        queryAnalysis,
        { databases: dbDisplay.split(', ').map((s) => s.trim()), totalSearched: Math.max(retrievedDocuments.length * 50, 1000), documents: retrievedDocuments },
        { rankedDocuments: [...retrievedDocuments].sort((a, b) => b.relevanceScore - a.relevanceScore) },
        { documents: retrievedDocuments, extractedFindings: synthesis.keyFindings },
        synthesis,
    ];
    return { unifiedResult, phasePayloads };
}
