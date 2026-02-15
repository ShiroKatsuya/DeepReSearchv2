import request from 'supertest';
import type { Express } from 'express';

// We need to set env before importing app
const originalEnv = process.env;

describe('Model Adapter Layer', () => {
    let app: Express;

    beforeEach(() => {
        jest.resetModules();
        process.env = { ...originalEnv };
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    describe('Simulation Mode', () => {
        beforeEach(async () => {
            process.env.LLM_PROVIDER = 'simulation';
            process.env.JINA_API_KEY = 'test-key';
            const configModule = await import('../config');
            expect(configModule.IS_SIMULATION_MODE).toBe(true);
        });

        it('should set IS_SIMULATION_MODE to true when LLM_PROVIDER=simulation', async () => {
            const { IS_SIMULATION_MODE, LLM_PROVIDER } = await import('../config');
            expect(IS_SIMULATION_MODE).toBe(true);
            expect(LLM_PROVIDER).toBe('simulation');
        });

        it('should return null from getModel in simulation mode', async () => {
            const { getModel } = await import('../config');
            const model = getModel('agent' as any);
            expect(model).toBeNull();
        });
    });

    describe('Ollama Provider', () => {
        it('should accept ollama as a valid provider', async () => {
            process.env.LLM_PROVIDER = 'ollama';
            process.env.JINA_API_KEY = 'test-key';
            const { LLM_PROVIDER } = await import('../config');
            expect(LLM_PROVIDER).toBe('ollama');
        });

        it('should create an OpenAI-compatible model for Ollama', async () => {
            process.env.LLM_PROVIDER = 'ollama';
            process.env.OLLAMA_BASE_URL = 'http://localhost:11434/v1';
            process.env.JINA_API_KEY = 'test-key';
            const { getModel } = await import('../config');
            const model = getModel('agent' as any);
            expect(model).not.toBeNull();
        });
    });

    describe('Provider Validation', () => {
        it('should throw on invalid provider', async () => {
            process.env.LLM_PROVIDER = 'invalid_provider';
            process.env.JINA_API_KEY = 'test-key';
            await expect(import('../config')).rejects.toThrow('Invalid LLM provider');
        });

        it('should not require GEMINI_API_KEY when using ollama', async () => {
            process.env.LLM_PROVIDER = 'ollama';
            process.env.JINA_API_KEY = 'test-key';
            delete process.env.GEMINI_API_KEY;
            // Should not throw
            const { LLM_PROVIDER } = await import('../config');
            expect(LLM_PROVIDER).toBe('ollama');
        });

        it('should not require GEMINI_API_KEY when using simulation', async () => {
            process.env.LLM_PROVIDER = 'simulation';
            process.env.JINA_API_KEY = 'test-key';
            delete process.env.GEMINI_API_KEY;
            // Should not throw
            const { IS_SIMULATION_MODE } = await import('../config');
            expect(IS_SIMULATION_MODE).toBe(true);
        });
    });
});

describe('Status & Health Endpoints', () => {
    let app: Express;

    beforeEach(async () => {
        jest.resetModules();
        process.env = { ...originalEnv };
        process.env.LLM_PROVIDER = 'simulation';
        process.env.JINA_API_KEY = 'test-key';
        const appModule = await import('../app');
        app = appModule.default;
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    describe('GET /api/status', () => {
        it('should return simulation status', async () => {
            const res = await request(app).get('/api/status');
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('provider');
            expect(res.body).toHaveProperty('isSimulation');
            expect(res.body).toHaveProperty('isFallback');
            expect(res.body).toHaveProperty('model');
            expect(res.body).toHaveProperty('ollamaAvailable');
        });

        it('should indicate simulation mode', async () => {
            const res = await request(app).get('/api/status');
            expect(res.body.provider).toBe('simulation');
            expect(res.body.isSimulation).toBe(true);
        });
    });

    describe('GET /health/ollama', () => {
        it('should return Ollama availability', async () => {
            const res = await request(app).get('/health/ollama');
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('available');
        });

        it('should report Ollama as unavailable when not running', async () => {
            // Ollama is unlikely to be running in test environment
            const res = await request(app).get('/health/ollama');
            expect(res.body.available).toBe(false);
        });
    });

    describe('GET /health', () => {
        it('should return ok status', async () => {
            const res = await request(app).get('/health');
            expect(res.status).toBe(200);
            expect(res.body.status).toBe('ok');
        });
    });
});
