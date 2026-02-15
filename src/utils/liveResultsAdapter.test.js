import { describe, it, expect } from 'vitest';
import { adaptLiveResultsToSimulation } from './liveResultsAdapter';

describe('adaptLiveResultsToSimulation', () => {
    it('transforms live answer with content and annotations into unified format', () => {
        const liveAnswer = {
            content: 'This is the **summary** with [1] citation.',
            annotations: [
                {
                    type: 'url_citation',
                    url_citation: {
                        title: 'Example Article',
                        url: 'https://example.com/article',
                        exactQuote: 'Relevant quote from the source.',
                        dateTime: '2024-01-15',
                    },
                },
            ],
            confidence: 0.9,
        };

        const result = adaptLiveResultsToSimulation(liveAnswer);

        expect(result).toHaveProperty('synthesis');
        expect(result).toHaveProperty('retrievedDocuments');

        expect(result.synthesis.summary).toBe('This is the **summary** with [1] citation.');
        expect(result.synthesis.confidence).toBe(90);
        expect(result.synthesis.evidenceLevel).toBe('Based on web sources and cited references');
        expect(result.synthesis.keyFindings).toBeInstanceOf(Array);

        expect(result.retrievedDocuments).toHaveLength(1);
        expect(result.retrievedDocuments[0]).toMatchObject({
            title: 'Example Article',
            url: 'https://example.com/article',
            excerpt: 'Relevant quote from the source.',
            evidenceType: 'web',
            relevanceScore: 0.85,
        });
    });

    it('extracts keyFindings from markdown bullet points', () => {
        const liveAnswer = {
            content: `Main summary here.

- First key finding is important.
- Second finding with more detail.
- Third bullet point.`,
            annotations: [],
        };

        const result = adaptLiveResultsToSimulation(liveAnswer);

        expect(result.synthesis.keyFindings).toContain('First key finding is important.');
        expect(result.synthesis.keyFindings).toContain('Second finding with more detail.');
        expect(result.synthesis.keyFindings).toContain('Third bullet point.');
    });

    it('extracts keyFindings from numbered list when no bullets', () => {
        const liveAnswer = {
            content: `Summary.

1. First numbered finding.
2. Second numbered finding.`,
            annotations: [],
        };

        const result = adaptLiveResultsToSimulation(liveAnswer);

        expect(result.synthesis.keyFindings.length).toBeGreaterThan(0);
        expect(result.synthesis.keyFindings.some((f) => f.includes('First numbered'))).toBe(true);
    });

    it('falls back to first 3 sentences when no bullets', () => {
        const liveAnswer = {
            content: 'First sentence is here. Second sentence follows after. Third sentence completes the set. Fourth ignored.',
            annotations: [],
        };

        const result = adaptLiveResultsToSimulation(liveAnswer);

        expect(result.synthesis.keyFindings.length).toBeGreaterThanOrEqual(2);
        expect(result.synthesis.keyFindings.length).toBeLessThanOrEqual(4);
    });

    it('handles empty or missing content', () => {
        const result = adaptLiveResultsToSimulation({});
        expect(result.synthesis.summary).toBe('');
        expect(result.synthesis.keyFindings).toEqual([]);
        expect(result.retrievedDocuments).toEqual([]);
    });

    it('maps multiple annotations to retrievedDocuments', () => {
        const liveAnswer = {
            content: 'Answer',
            annotations: [
                { url_citation: { title: 'A', url: 'https://a.com', exactQuote: 'q1' } },
                { url_citation: { title: 'B', url: 'https://b.com', exactQuote: 'q2' } },
            ],
        };

        const result = adaptLiveResultsToSimulation(liveAnswer);
        expect(result.retrievedDocuments).toHaveLength(2);
        expect(result.retrievedDocuments[0].title).toBe('A');
        expect(result.retrievedDocuments[1].title).toBe('B');
    });

    it('uses default confidence when not provided', () => {
        const result = adaptLiveResultsToSimulation({ content: 'x' });
        expect(result.synthesis.confidence).toBe(92); // 0.92 * 100
    });
});
