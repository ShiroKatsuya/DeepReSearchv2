import { search } from '../jina-search';
import { TokenTracker } from '../../utils/token-tracker';

describe('search', () => {
  it.skip('should perform search with Jina API (skipped due to insufficient balance)', async () => {
    const tokenTracker = new TokenTracker();
    const mockQuery = {
      q: 'TypeScript programming',
    };
    const { response } = await search(mockQuery, undefined, undefined, undefined, tokenTracker);
    expect(response).toBeDefined();
    expect(response.results).toBeDefined();
    if (response.results === undefined) {
      throw new Error('Response results is undefined');
    }
    expect(Array.isArray(response.results)).toBe(true);
    expect(response.results.length).toBeGreaterThan(0);
  }, 15000);

  it('should handle empty query', async () => {
    const emptyQuery = {
      q: '',
    };
    await expect(search(emptyQuery)).rejects.toThrow();
  }, 15000);

  beforeEach(() => {
    jest.setTimeout(15000);
  });
});
