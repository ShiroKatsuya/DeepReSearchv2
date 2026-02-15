import { getSummaryFromEvidence } from '../synthesis-from-evidence';

const NO_SUMMARY = 'No summary could be generated for this query.';

describe('synthesis-from-evidence', () => {
  it('returns answer text when non-empty', () => {
    const { summary, usedFallback } = getSummaryFromEvidence({
      answerText: 'This is the model answer.',
      keyFindings: [],
      documents: [],
    });
    expect(summary).toBe('This is the model answer.');
    expect(usedFallback).toBe(false);
  });

  it('returns synthesized summary from keyFindings when answer is empty', () => {
    const { summary, usedFallback } = getSummaryFromEvidence({
      answerText: '',
      keyFindings: ['Finding one.', 'Finding two.'],
      documents: [],
    });
    expect(summary).not.toBe(NO_SUMMARY);
    expect(summary).toContain('Based on the retrieved sources');
    expect(summary).toContain('Finding one.');
    expect(summary).toContain('Finding two.');
    expect(usedFallback).toBe(false);
  });

  it('returns synthesized summary from documents when answer is empty and no findings', () => {
    const { summary, usedFallback } = getSummaryFromEvidence({
      answerText: '',
      keyFindings: [],
      documents: [
        { title: 'Source A', excerpt: 'Excerpt from source A.' },
        { title: 'Source B', excerpt: 'Excerpt from source B.' },
      ],
    });
    expect(summary).not.toBe(NO_SUMMARY);
    expect(summary).toContain('Based on the retrieved sources');
    expect(summary).toContain('Excerpt from source A');
    expect(usedFallback).toBe(false);
  });

  it('returns fallback message only when no evidence', () => {
    const { summary, usedFallback } = getSummaryFromEvidence({
      answerText: '',
      keyFindings: [],
      documents: [],
    });
    expect(summary).toBe(NO_SUMMARY);
    expect(usedFallback).toBe(true);
  });

  it('never returns null or undefined summary', () => {
    const a = getSummaryFromEvidence({ answerText: '', keyFindings: [], documents: [] });
    const b = getSummaryFromEvidence({ answerText: 'x', keyFindings: [], documents: [] });
    const c = getSummaryFromEvidence({ answerText: '  ', keyFindings: ['f'], documents: [] });
    expect(a.summary).toBeDefined();
    expect(a.summary).not.toBeNull();
    expect(typeof a.summary).toBe('string');
    expect(b.summary).toBeDefined();
    expect(c.summary).toBeDefined();
  });

  it('trims answer text and uses it when non-empty after trim', () => {
    const { summary } = getSummaryFromEvidence({
      answerText: '  Actual content  ',
      keyFindings: [],
      documents: [],
    });
    expect(summary).toBe('Actual content');
  });
});
