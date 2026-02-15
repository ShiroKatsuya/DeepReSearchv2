import { z } from 'zod';
import { TrackerContext } from '../types';
import { SimulationDocument } from '../types';
import { ObjectGeneratorSafe } from '../utils/safe-generator';
import { getModel, IS_SIMULATION_MODE } from '../config';
import { logDebug, logError, logWarning } from '../logging';

const TOOL_NAME = 'evidenceScorer';

const EVIDENCE_SCORER_MAX_DOCS = 25;

const EvidenceScorerSchema = z.object({
  scores: z.array(
    z.object({
      documentIndex: z.number().describe('Zero-based index of the document'),
      relevanceScore: z.number().min(0).max(1).describe('Relevance of the document to the query (0-1)'),
      confidenceScore: z.number().min(0).max(1).optional().describe('Confidence in this relevance assessment (0-1)'),
      importanceWeight: z.number().min(0).max(1).optional().describe('Importance weight for synthesis (0-1)'),
      rationale: z.string().optional().describe('Brief one-sentence rationale for the score'),
    })
  ),
});

function buildPrompt(query: string, documents: Array<{ title?: string; excerpt?: string; url?: string }>): string {
  const docList = documents
    .slice(0, EVIDENCE_SCORER_MAX_DOCS)
    .map(
      (d, i) =>
        `[${i}] Title: ${(d.title ?? '').slice(0, 120)} | Excerpt: ${(d.excerpt ?? '').slice(0, 300)}${(d.excerpt ?? '').length > 300 ? '…' : ''}`
    )
    .join('\n');
  return `Query: ${query}

Documents (index, title, excerpt):
${docList}

For each document above, output its zero-based index and your assessed relevance score (0-1), optional confidence (0-1), optional importance weight (0-1), and optional one-sentence rationale. Base scores on how well the source supports the query, source credibility, and usefulness for synthesis.`;
}

function clamp01(n: number): number {
  if (typeof n !== 'number' || isNaN(n)) return 0.5;
  return Math.max(0, Math.min(1, n));
}

/**
 * Scores documents by relevance, confidence, and importance using the model.
 * When in simulation mode or model is unavailable, returns documents unchanged.
 * Limits to EVIDENCE_SCORER_MAX_DOCS to control tokens and latency.
 */
export async function scoreEvidenceDocuments(
  query: string,
  documents: SimulationDocument[],
  context: TrackerContext
): Promise<SimulationDocument[]> {
  if (!query?.trim() || !Array.isArray(documents) || documents.length === 0) {
    return documents;
  }

  const modelInstance = getModel(TOOL_NAME as any);
  if (modelInstance === null || IS_SIMULATION_MODE) {
    logDebug('[evidenceScorer] Skipping model call (simulation or no model); returning documents unchanged');
    return documents;
  }

  const limited = documents.slice(0, EVIDENCE_SCORER_MAX_DOCS);
  const system = `You are an evidence analyst. Given a research query and a list of document snippets (title + excerpt), score each document's relevance to the query (0-1), optional confidence in that score (0-1), optional importance for synthesis (0-1), and optional one-sentence rationale. Output a "scores" array with one object per document: documentIndex (zero-based), relevanceScore, and optionally confidenceScore, importanceWeight, rationale. Be concise.`;

  try {
    const generator = new ObjectGeneratorSafe(context?.tokenTracker);
    const result = await generator.generateObject({
      model: TOOL_NAME as any,
      schema: EvidenceScorerSchema,
      system,
      prompt: buildPrompt(query, limited),
      numRetries: 1,
    });

    const parsed = result.object as z.infer<typeof EvidenceScorerSchema>;
    if (!parsed?.scores || !Array.isArray(parsed.scores)) {
      logWarning('[evidenceScorer] Invalid or missing scores from model; returning documents unchanged');
      return documents;
    }

    const scoredDocs = documents.map((doc, i) => {
      const entry = parsed.scores.find((s) => s.documentIndex === i);
      if (!entry) return doc;
      return {
        ...doc,
        relevanceScore: clamp01(entry.relevanceScore),
        ...(entry.confidenceScore !== undefined && { confidenceScore: clamp01(entry.confidenceScore) }),
        ...(entry.importanceWeight !== undefined && { importanceWeight: clamp01(entry.importanceWeight) }),
        ...(entry.rationale !== undefined && entry.rationale !== '' && { relevanceRationale: entry.rationale }),
      };
    });

    logDebug('[evidenceScorer] Applied model scores to documents', { count: parsed.scores.length });
    return scoredDocs;
  } catch (err) {
    logError('[evidenceScorer] Failed to score documents', { error: err instanceof Error ? err.message : String(err) });
    return documents;
  }
}
