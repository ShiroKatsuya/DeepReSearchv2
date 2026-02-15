
import { executeSearchQueries } from '../agent';
import { ActionTracker } from '../utils/action-tracker';
import { TokenTracker } from '../utils/token-tracker';
import { Schemas } from '../utils/schemas';
import * as jinaSearch from '../tools/jina-search';
import { JinaSearchResponse, SearchSnippet, WebContent } from '../types';



jest.mock('../tools/jina-search');
jest.mock('../utils/url-tools', () => ({
    normalizeUrl: jest.fn((url) => url),
    normalizeHostName: jest.fn((url) => 'example.com'),
    addToAllURLs: jest.fn((r, allURLs) => {
        allURLs[r.url] = r;
        return 1;
    }),
    rankURLs: jest.fn().mockResolvedValue({ weightedURLs: [], replacementReasoning: [] }),
    filterURLs: jest.fn((allURLs: Record<string, unknown>) => Object.values(allURLs)),
    sortSelectURLs: jest.fn((urls: unknown[]) => urls?.slice(0, 20) ?? []),
    keepKPerHostname: jest.fn((urls: unknown[]) => urls ?? []),
    getLastModified: jest.fn().mockResolvedValue(undefined),
    processURLs: jest.fn().mockResolvedValue({ urlResults: [], success: false }),
    fixBadURLMdLinks: jest.fn((md: string) => md),
    extractUrlsWithDescription: jest.fn(() => [])
}));

describe('Simulation Compatibility - Phase 1', () => {
    let actionTracker: ActionTracker;
    let tokenTracker: TokenTracker;
    // Mock Schemas
    const MockSchemas = {
        languageCode: 'en'
    } as unknown as Schemas;

    beforeEach(() => {
        actionTracker = new ActionTracker();
        tokenTracker = new TokenTracker();
        jest.clearAllMocks();
    });

    it('should emit Phase 1 events with correct structure', async () => {
        const mockSearch = jinaSearch.search as jest.Mock;
        mockSearch.mockResolvedValue({
            response: {
                results: [
                    { title: 'Doc 1', snippet: 'Content 1', url: 'http://example.com/1', date: '2023-01-01' },
                    { title: 'Doc 2', snippet: 'Content 2', url: 'http://example.com/2' }
                ]
            } as JinaSearchResponse
        });

        const trackPhaseSpy = jest.spyOn(actionTracker, 'trackPhase');

        const context = { actionTracker, tokenTracker };
        const allURLs: Record<string, SearchSnippet> = {};
        const webContents: Record<string, WebContent> = {};

        await executeSearchQueries(
            [{ q: 'test query' }],
            context,
            allURLs,
            MockSchemas,
            webContents,
            undefined, // onlyHostnames
            'jina' // searchProvider
        );

        // Phase 1 is emitted only when we have documents (no empty initial emission)
        expect(trackPhaseSpy).not.toHaveBeenCalledWith(1, expect.objectContaining({
            documents: []
        }));

        // executeSearchQueries calls trackPhase(1, ...) after adding results
        expect(trackPhaseSpy).toHaveBeenCalledWith(1, expect.objectContaining({
            databases: expect.any(Array),
            totalSearched: expect.any(Number),
            documents: expect.arrayContaining([
                expect.objectContaining({ title: 'Doc 1', url: 'http://example.com/1' }),
                expect.objectContaining({ title: 'Doc 2', url: 'http://example.com/2' })
            ])
        }));

        // Check documents structure matches SimulationDocument
        const lastCall = trackPhaseSpy.mock.calls[trackPhaseSpy.mock.calls.length - 1];
        const payload = lastCall[1] as any;
        expect(payload.documents[0]).toHaveProperty('id');
        expect(payload.documents[0]).toHaveProperty('relevanceScore');
        expect(payload.documents[0].year).toBe(2023); // Check date parsing
    });
});

import { convertToSimulationDocument, stableDocId } from '../utils/simulation-tools';

describe('Simulation Tools', () => {
    it('should correctly convert SearchSnippet to SimulationDocument with stable URL-based ID', () => {
        const snippet: any = {
            title: 'Test Title',
            url: 'http://example.com/doc',
            description: 'Test Description',
            finalScore: 0.9
        };
        const doc = convertToSimulationDocument(snippet, 0);
        expect(doc.id).toMatch(/^doc-[a-f0-9]{12}$/);
        expect(doc.id).toBe(stableDocId('http://example.com/doc'));
        expect(doc.title).toBe('Test Title');
        expect(doc.url).toBe('http://example.com/doc');
        expect(doc.relevanceScore).toBe(0.9);
        expect(doc.evidenceType).toBe('web');
        expect(doc.excerpt).toBe('Test Description');
    });

    it('stableDocId should be stable for the same URL across calls', () => {
        const url = 'https://example.com/page';
        expect(stableDocId(url)).toBe(stableDocId(url));
        expect(stableDocId(url)).toMatch(/^doc-[a-f0-9]{12}$/);
    });
});

describe('ActionTracker pipeline state', () => {
    it('should track completed phases and not emit lower phase after higher', () => {
        const tracker = new ActionTracker();
        const trackPhaseSpy = jest.spyOn(tracker, 'trackPhase');
        const emitSpy = jest.spyOn(tracker, 'emit');

        tracker.trackPhase(1, { documents: [{ id: 'doc-1' }] });
        expect(tracker.hasCompletedPhase(1)).toBe(true);
        expect(tracker.hasCompletedPhase(2)).toBe(false);
        expect(emitSpy).toHaveBeenCalledTimes(1);

        tracker.trackPhase(2, { rankedDocuments: [] });
        expect(tracker.hasCompletedPhase(2)).toBe(true);
        expect(emitSpy).toHaveBeenCalledTimes(2);

        // Should not emit Phase 1 again after Phase 2 (guard)
        tracker.trackPhase(1, { documents: [] });
        expect(trackPhaseSpy).toHaveBeenCalledTimes(3);
        expect(emitSpy).toHaveBeenCalledTimes(2); // no new emit for lower phase
    });

    it('reset should clear completed phases', () => {
        const tracker = new ActionTracker();
        tracker.trackPhase(1, {});
        expect(tracker.hasCompletedPhase(1)).toBe(true);
        tracker.reset();
        expect(tracker.hasCompletedPhase(1)).toBe(false);
    });
});
