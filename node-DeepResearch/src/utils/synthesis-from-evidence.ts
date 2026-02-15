import { SimulationDocument } from '../types';
import { EVIDENCE_LENGTH_LIMIT } from '../config';

const NO_SUMMARY_MESSAGE = 'No summary could be generated for this query.';

export interface SynthesisFromEvidenceInput {
  /** Main answer text from the model (mdAnswer or answer). */
  answerText: string;
  /** Extracted key findings (bullets or sentences). */
  keyFindings: string[];
  /** Retrieved documents with excerpt/title for fallback synthesis. */
  documents: Array<{ excerpt?: string; title?: string }>;
}

export interface SynthesisFromEvidenceResult {
  summary: string;
  usedFallback: boolean;
}

/**
 * Computes the Evidence-Based Summary from the model answer or, when answer is empty,
 * from extracted evidence (key findings + document excerpts). The fallback message
 * is used only when there is no valid evidence.
 * Guarantees summary is never null/undefined.
 */
export function getSummaryFromEvidence(input: SynthesisFromEvidenceInput): SynthesisFromEvidenceResult {
  const { answerText, keyFindings, documents } = input;
  const trimmed = (answerText ?? '').trim();

  if (trimmed.length > 0) {
    return { summary: trimmed, usedFallback: false };
  }

  const hasFindings = Array.isArray(keyFindings) && keyFindings.length > 0;
  const hasDocs = Array.isArray(documents) && documents.length > 0;

  if (!hasFindings && !hasDocs) {
    return { summary: NO_SUMMARY_MESSAGE, usedFallback: true };
  }

  // Option B: Build a structured summary from key findings and top document excerpts
  // (no extra model call). Documented as fallback when main answer is missing.
  const parts: string[] = [];
  parts.push('Based on the retrieved sources and extracted evidence:\n\n');

  if (hasFindings) {
    parts.push(keyFindings.slice(0, 10).map((f) => `• ${f}`).join('\n'));
  }

  if (hasDocs && (!hasFindings || keyFindings.length < 5)) {
    const excerpts = documents
      .slice(0, 5)
      .map((d) => (d.excerpt || d.title || '').trim())
      .filter(Boolean)
      .map((s) => s.slice(0, EVIDENCE_LENGTH_LIMIT) + (s.length > EVIDENCE_LENGTH_LIMIT ? '…' : ''));
    if (excerpts.length > 0) {
      if (parts.length > 1) parts.push('\n\n');
      parts.push('Relevant excerpts from sources:\n\n');
      parts.push(excerpts.map((e) => `• ${e}`).join('\n\n'));
    }
  }

  const summary = parts.join('').trim() || NO_SUMMARY_MESSAGE;
  return { summary, usedFallback: summary === NO_SUMMARY_MESSAGE };
}
