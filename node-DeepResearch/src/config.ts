import dotenv from 'dotenv';
import { ProxyAgent, setGlobalDispatcher } from 'undici';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI, OpenAIProviderSettings } from '@ai-sdk/openai';
import configJson from '../config.json';
import { logInfo, logError, logDebug, logWarning } from './logging';
import path from 'path';
// Load environment variables
const envPath = path.resolve(__dirname, '../.env');
const dotenvResult = dotenv.config({ path: envPath });
if (dotenvResult.error) {
  logError('Failed to load .env file', { error: dotenvResult.error, path: envPath });
} else {
  logInfo('Loaded .env file successfully', { path: envPath });
}

// Types
export type LLMProvider = 'openai' | 'gemini' | 'vertex' | 'ollama' | 'simulation';
export type ToolName = keyof typeof configJson.models.gemini.tools;

// Type definitions for our config structure
type EnvConfig = typeof configJson.env;

interface ProviderConfig {
  createClient: string;
  clientConfig?: Record<string, any>;
}

// Environment setup
const env: EnvConfig = { ...configJson.env };
(Object.keys(env) as (keyof EnvConfig)[]).forEach(key => {
  if (process.env[key]) {
    env[key] = process.env[key] || env[key];
  }
});

// Setup proxy if present
if (env.https_proxy) {
  try {
    const proxyUrl = new URL(env.https_proxy).toString();
    const dispatcher = new ProxyAgent({ uri: proxyUrl });
    setGlobalDispatcher(dispatcher);
  } catch (error) {
    logError('Failed to set proxy:', { error });
  }
}

// Export environment variables
export const OPENAI_BASE_URL = env.OPENAI_BASE_URL;
export const GEMINI_API_KEY = env.GEMINI_API_KEY;
export const OPENAI_API_KEY = env.OPENAI_API_KEY;
export const JINA_API_KEY = env.JINA_API_KEY;
export const BRAVE_API_KEY = env.BRAVE_API_KEY;
export const SERPER_API_KEY = env.SERPER_API_KEY;
export const OLLAMA_BASE_URL = env.OLLAMA_BASE_URL || 'http://localhost:11434/v1';
export const SEARCH_PROVIDER = configJson.defaults.search_provider;
export const STEP_SLEEP = configJson.defaults.step_sleep;

// Processing Limits
export const QUERY_ANALYSIS_MAX_TOKENS = parseInt(process.env.QUERY_ANALYSIS_MAX_TOKENS || '2000', 10);
export const QUERY_ANALYSIS_MAX_CONCEPTS = parseInt(process.env.QUERY_ANALYSIS_MAX_CONCEPTS || '10', 10);
export const QUERY_ANALYSIS_DEPTH = process.env.QUERY_ANALYSIS_DEPTH || 'high';

export const RETRIEVAL_TOP_K = parseInt(process.env.RETRIEVAL_TOP_K || '30', 10);
export const RETRIEVAL_MAX_DOCS = parseInt(process.env.RETRIEVAL_MAX_DOCS || '100', 10);
/** Max number of articles/documents to scan during retrieval; used for phase 1 "Articles Scanned" and to cap retrieval. */
export const ARTICLES_SCANNED_LIMIT = parseInt(process.env.ARTICLES_SCANNED_LIMIT || process.env.RETRIEVAL_MAX_DOCS || '100', 10);
export const RETRIEVAL_MIN_SCORE = parseFloat(process.env.RETRIEVAL_MIN_SCORE || '0.5');

export const RANKING_MAX_ITEMS = parseInt(process.env.RANKING_MAX_ITEMS || '20', 10);
export const RANKING_SCORE_THRESHOLD = parseFloat(process.env.RANKING_SCORE_THRESHOLD || '0.0');
/** Relevance score below this (0–1) triggers replacement with next doc from rerank list. Default 0.20 (20%). */
export const RANKING_LOW_SCORE_THRESHOLD = parseFloat(process.env.RANKING_LOW_SCORE_THRESHOLD || '0.20');
/** Extra docs to include in rerank pool for replacing low-scoring docs. Output count stays RANKING_MAX_ITEMS. */
export const RANKING_REPLACEMENT_BUFFER = parseInt(process.env.RANKING_REPLACEMENT_BUFFER || '10', 10);
export const RANKING_DEPTH = process.env.RANKING_DEPTH || 'standard';

export const EVIDENCE_MAX_SNIPPETS = parseInt(process.env.EVIDENCE_MAX_SNIPPETS || '10', 10);
export const EVIDENCE_MAX_SENTENCES = parseInt(process.env.EVIDENCE_MAX_SENTENCES || '10', 10);
export const EVIDENCE_LENGTH_LIMIT = parseInt(process.env.EVIDENCE_LENGTH_LIMIT || '1000', 10);

export const SYNTHESIS_MAX_TOKENS = parseInt(process.env.SYNTHESIS_MAX_TOKENS || '1000000', 10);
export const SYNTHESIS_MAX_STEPS = parseInt(process.env.SYNTHESIS_MAX_STEPS || '10', 10);
export const SYNTHESIS_REASONING_DEPTH = process.env.SYNTHESIS_REASONING_DEPTH || 'deep';



// Determine LLM provider
export const LLM_PROVIDER: LLMProvider = (() => {
  const provider = process.env.LLM_PROVIDER || configJson.defaults.llm_provider;
  logInfo(`LLM Provider resolution`, {
    envVar: process.env.LLM_PROVIDER,
    configFile: configJson.defaults.llm_provider,
    resolved: provider,
    ollamaModel: process.env.OLLAMA_MODEL
  });
  if (!isValidProvider(provider)) {
    throw new Error(`Invalid LLM provider: ${provider}`);
  }
  return provider;
})();

function isValidProvider(provider: string): provider is LLMProvider {
  return provider === 'openai' || provider === 'gemini' || provider === 'vertex' || provider === 'ollama' || provider === 'simulation';
}

// Simulation mode flag — true when explicitly set or after a fallback
export let IS_SIMULATION_MODE = LLM_PROVIDER === 'simulation';
export let FELL_BACK_TO_SIMULATION = false;

export function activateFallbackSimulation() {
  IS_SIMULATION_MODE = true;
  FELL_BACK_TO_SIMULATION = true;
  logWarning('Activated fallback simulation mode — live model backend is unreachable');
}

interface ToolConfig {
  model: string;
  temperature: number;
  maxTokens: number;
}

interface ToolOverrides {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

// Resolve provider key for config lookup (ollama uses its own section, simulation uses gemini defaults)
function getProviderConfigKey(): 'gemini' | 'openai' | 'ollama' {
  if (LLM_PROVIDER === 'vertex' || LLM_PROVIDER === 'simulation') return 'gemini';
  if (LLM_PROVIDER === 'ollama') return 'ollama';
  return LLM_PROVIDER as 'gemini' | 'openai';
}

// Get tool configuration
export function getToolConfig(toolName: ToolName): ToolConfig {
  const providerKey = getProviderConfigKey();
  const providerConfig = configJson.models[providerKey];
  const defaultConfig = providerConfig.default;
  const toolOverrides = providerConfig.tools[toolName] as ToolOverrides;

  // Check for model overrides from environment variables
  const envModelOverride = (() => {
    if (providerKey === 'gemini') return process.env.GEMINI_MODEL;
    if (providerKey === 'ollama') return process.env.OLLAMA_MODEL;
    if (providerKey === 'openai') return process.env.OPENAI_MODEL;
    return undefined;
  })();

  const model = toolOverrides.model ?? defaultConfig.model;

  return {
    model: (toolName === 'agent' && envModelOverride) ? envModelOverride : model,
    temperature: toolOverrides.temperature ?? defaultConfig.temperature,
    maxTokens: toolOverrides.maxTokens ?? defaultConfig.maxTokens
  };
}

export function getMaxTokens(toolName: ToolName): number {
  return getToolConfig(toolName).maxTokens;
}

// Get model instance — returns null for simulation mode
export function getModel(toolName: ToolName) {
  // Simulation mode does not need a real model
  if (IS_SIMULATION_MODE) {
    return null;
  }

  const config = getToolConfig(toolName);
  const providerConfig = (configJson.providers as Record<string, ProviderConfig | undefined>)[LLM_PROVIDER];

  if (LLM_PROVIDER === 'openai') {
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not found');
    }

    const opt: OpenAIProviderSettings = {
      apiKey: OPENAI_API_KEY,
      compatibility: providerConfig?.clientConfig?.compatibility
    };

    if (OPENAI_BASE_URL) {
      opt.baseURL = OPENAI_BASE_URL;
    }

    return createOpenAI(opt)(config.model);
  }

  if (LLM_PROVIDER === 'ollama') {
    // Ollama exposes an OpenAI-compatible endpoint
    const opt: OpenAIProviderSettings = {
      apiKey: 'ollama', // Ollama doesn't require a real key
      baseURL: OLLAMA_BASE_URL,
      compatibility: providerConfig?.clientConfig?.compatibility
    };

    return createOpenAI(opt)(config.model);
  }

  if (LLM_PROVIDER === 'vertex') {
    const createVertex = require('@ai-sdk/google-vertex').createVertex;
    return createVertex({ project: process.env.GCLOUD_PROJECT, ...providerConfig?.clientConfig })(config.model);
  }

  // Default: Gemini
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not found');
  }

  return createGoogleGenerativeAI({ apiKey: GEMINI_API_KEY })(config.model);
}

// Validate required environment variables (only for providers that need them)
if (LLM_PROVIDER === 'gemini' && !GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not found");
if (LLM_PROVIDER === 'openai' && !OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not found");
// Jina API key is required for search functionality unless in simulation mode
if (!JINA_API_KEY && LLM_PROVIDER !== 'simulation') {
  logWarning('JINA_API_KEY not found — search functionality will be limited');
}

// Log all configurations
const configSummary = {
  provider: {
    name: LLM_PROVIDER,
    isSimulation: IS_SIMULATION_MODE,
    model: LLM_PROVIDER === 'simulation'
      ? 'simulation (mock)'
      : getToolConfig('agent' as ToolName).model,
    ...(LLM_PROVIDER === 'openai' && { baseUrl: OPENAI_BASE_URL }),
    ...(LLM_PROVIDER === 'ollama' && { baseUrl: OLLAMA_BASE_URL }),
  },
  search: {
    provider: SEARCH_PROVIDER
  },
  tools: IS_SIMULATION_MODE ? {} : Object.fromEntries(
    Object.keys(configJson.models[getProviderConfigKey()].tools).map(name => [
      name,
      getToolConfig(name as ToolName)
    ])
  ),
  defaults: {
    stepSleep: STEP_SLEEP
  }
};

logInfo('Configuration Summary:', { summary: configSummary });
