import { z } from 'zod';
import {
  CoreMessage,
  generateObject,
  LanguageModelUsage,
  NoObjectGeneratedError,
  Schema
} from "ai";
import { TokenTracker } from "./token-tracker";
import { getModel, ToolName, getToolConfig, IS_SIMULATION_MODE, activateFallbackSimulation, LLM_PROVIDER } from "../config";
import Hjson from 'hjson';
import { logError, logDebug, logWarning } from '../logging';

// Dynamic import for ESM module
const getJsonRepair = async () => {
  const { jsonrepair } = await import('jsonrepair');
  return jsonrepair;
};

interface GenerateObjectResult<T> {
  object: T;
  usage: LanguageModelUsage;
}

interface GenerateOptions<T> {
  model: ToolName;
  schema: z.ZodType<T> | Schema<T>;
  prompt?: string;
  system?: string;
  messages?: CoreMessage[];
  numRetries?: number;
  /** When all recovery fails, return this instead of throwing. Enables graceful degradation. */
  fallbackObject?: T;
}

export class ObjectGeneratorSafe {
  private tokenTracker: TokenTracker;

  constructor(tokenTracker?: TokenTracker) {
    this.tokenTracker = tokenTracker || new TokenTracker();
  }

  /**
   * Creates a distilled version of a schema by removing all descriptions
   * This makes the schema simpler for fallback parsing scenarios
   */
  private createDistilledSchema<T>(schema: z.ZodType<T> | Schema<T>): z.ZodType<T> | Schema<T> {
    // For zod schemas
    if (schema instanceof z.ZodType) {
      return this.stripZodDescriptions(schema);
    }

    // For AI SDK Schema objects
    if (typeof schema === 'object' && schema !== null) {
      return this.stripSchemaDescriptions(schema as Schema<T>);
    }

    // If we can't determine the schema type, return as is
    return schema;
  }

  /**
   * Recursively strips descriptions from Zod schemas
   */
  private stripZodDescriptions<T>(zodSchema: z.ZodType<T>): z.ZodType<T> {
    if (zodSchema instanceof z.ZodObject) {
      const shape = zodSchema._def.shape();
      const newShape: Record<string, any> = {};

      for (const key in shape) {
        if (Object.prototype.hasOwnProperty.call(shape, key)) {
          // Recursively strip descriptions from nested schemas
          newShape[key] = this.stripZodDescriptions(shape[key]);
        }
      }

      return z.object(newShape) as unknown as z.ZodType<T>;
    }

    if (zodSchema instanceof z.ZodArray) {
      return z.array(this.stripZodDescriptions(zodSchema._def.type)) as unknown as z.ZodType<T>;
    }

    if (zodSchema instanceof z.ZodString) {
      // Create a new string schema without any describe() metadata
      return z.string() as unknown as z.ZodType<T>;
    }

    if (zodSchema instanceof z.ZodUnion || zodSchema instanceof z.ZodIntersection) {
      // These are more complex schemas that would need special handling
      // This is a simplified implementation
      return zodSchema;
    }

    // For other primitive types or complex types we're not handling specifically,
    // return as is
    return zodSchema;
  }

  /**
   * Strips descriptions from AI SDK Schema objects
   */
  private stripSchemaDescriptions<T>(schema: Schema<T>): Schema<T> {
    // Deep clone the schema to avoid modifying the original
    const clonedSchema = JSON.parse(JSON.stringify(schema));

    // Recursively remove description properties
    const removeDescriptions = (obj: any) => {
      if (typeof obj !== 'object' || obj === null) return;

      if (obj.properties) {
        for (const key in obj.properties) {
          // Remove description property
          if (obj.properties[key].description) {
            delete obj.properties[key].description;
          }

          // Recursively process nested properties
          removeDescriptions(obj.properties[key]);
        }
      }

      // Handle arrays
      if (obj.items) {
        if (obj.items.description) {
          delete obj.items.description;
        }
        removeDescriptions(obj.items);
      }

      // Handle any other nested objects that might contain descriptions
      if (obj.anyOf) obj.anyOf.forEach(removeDescriptions);
      if (obj.allOf) obj.allOf.forEach(removeDescriptions);
      if (obj.oneOf) obj.oneOf.forEach(removeDescriptions);
    };

    removeDescriptions(clonedSchema);
    return clonedSchema;
  }

  async generateObject<T>(options: GenerateOptions<T>): Promise<GenerateObjectResult<T>> {
    const {
      model,
      schema,
      prompt,
      system,
      messages,
      numRetries = 0,
      fallbackObject,
    } = options;

    if (!model || !schema) {
      throw new Error('Model and schema are required parameters');
    }

    // Simulation mode: return deterministic mock response
    const modelInstance = getModel(model);
    if (modelInstance === null) {
      logDebug('Simulation mode: returning mock response');
      const mockObject = {
        action: 'answer',
        think: '[Simulation Mode] This is a demo response generated without a live model backend.',
        answer: {
          action: 'answer',
          think: 'Simulation mode active — no live LLM connected.',
          answer: 'This is a simulated response for demonstration purposes. To get real AI-powered results, configure a live model backend (Gemini or Ollama) in your .env file.',
          references: [],
          isFinal: true,
        },
      } as unknown as T;

      return {
        object: mockObject,
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 } as LanguageModelUsage,
      };
    }

    try {
      // Primary attempt with main model
      const result = await generateObject({
        model: modelInstance,
        schema,
        prompt,
        system,
        messages,
        maxTokens: getToolConfig(model).maxTokens,
        temperature: getToolConfig(model).temperature,
        providerOptions: {
          google: {
            thinkingConfig: {
              thinkingBudget: 0  // Disable Gemini's built-in thinking to avoid conflict with our schema's think field
            }
          }
        },
        mode: LLM_PROVIDER === 'ollama' ? 'json' : 'auto',
      });

      this.tokenTracker.trackUsage(model, result.usage);
      return result;

    } catch (error) {
      // Check for connectivity errors (Ollama not running, API unreachable)
      const isConnectivityError = error instanceof Error && (
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('ENOTFOUND') ||
        error.message.includes('ETIMEDOUT') ||
        error.message.includes('fetch failed') ||
        error.message.includes('network')
      );

      if (isConnectivityError && !IS_SIMULATION_MODE) {
        logWarning(`Connectivity error with ${model}, falling back to simulation mode: ${(error as Error).message}`);
        activateFallbackSimulation();
        // Retry with simulation mode now active
        return this.generateObject(options);
      }

      // First fallback: Try manual parsing of the error response
      try {
        const errorResult = await this.handleGenerateObjectError<T>(error, options);
        this.tokenTracker.trackUsage(model, errorResult.usage);
        return errorResult;

      } catch (parseError) {

        if (numRetries > 0) {
          logWarning(`${model} failed on object generation -> manual parsing failed -> retry with ${numRetries - 1} retries remaining`);
          return this.generateObject({
            model,
            schema,
            prompt,
            system,
            messages,
            numRetries: numRetries - 1,
            fallbackObject,
          });
        }

        // If fallbackObject is provided, return it immediately to avoid noisy fallback model attempts
        if (fallbackObject !== undefined) {
          logWarning(`${model} failed on object generation; using fallback object`);
          return {
            object: fallbackObject,
            usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 } as LanguageModelUsage,
          };
        }

        {
          // Second fallback: Try with fallback model if provided (no fallbackObject)
          logWarning(`${model} failed on object generation -> manual parsing failed -> trying fallback with distilled schema`);
          try {
            let failedOutput = '';

            if (NoObjectGeneratedError.isInstance(parseError)) {
              const raw = (parseError as any).text;
              if (typeof raw === 'string' && raw.length > 0) {
                const idx = raw.lastIndexOf('"url":');
                failedOutput = idx >= 0 ? raw.slice(0, Math.min(idx, 8000)) : raw.slice(0, 8000);
              }
              logDebug(`Failed output length: ${failedOutput.length}`);
            }
            logDebug(`Prompt: ${failedOutput}`);

            // Create a distilled version of the schema without descriptions
            const distilledSchema = this.createDistilledSchema(schema);

            const fallbackModelInstance = getModel('fallback');
            if (fallbackModelInstance === null) {
              // In simulation mode, return mock
              logWarning('Fallback model is also in simulation mode');
              activateFallbackSimulation();
              return this.generateObject(options);
            }

            const fallbackResult = await generateObject({
              model: fallbackModelInstance,
              schema: distilledSchema,
              prompt: `Following the given JSON schema, extract the field from below: \n\n ${failedOutput}`,
              temperature: getToolConfig('fallback').temperature,
              providerOptions: {
                google: {
                  thinkingConfig: {
                    thinkingBudget: 0
                  }
                }
              }
            });

            this.tokenTracker.trackUsage('fallback', fallbackResult.usage); // Track against fallback model
            logDebug('Distilled schema parse success!');
            return fallbackResult;
          } catch (fallbackError) {
            // If fallback model also fails, try parsing its error response
            try {
              const lastChanceResult = await this.handleGenerateObjectError<T>(fallbackError, options);
              this.tokenTracker.trackUsage('fallback', lastChanceResult.usage);
              return lastChanceResult;
            } catch (finalError) {
              if (fallbackObject !== undefined) {
                logWarning('All recovery mechanisms failed; using fallback object');
                return {
                  object: fallbackObject,
                  usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 } as LanguageModelUsage,
                };
              }
              logError('All recovery mechanisms failed');
              throw error; // Throw original error for better debugging
            }
          }
        }
      }
    }
  }

  private async handleGenerateObjectError<T>(error: unknown, options?: GenerateOptions<T>): Promise<GenerateObjectResult<T>> {
    if (NoObjectGeneratedError.isInstance(error)) {
      const err = error as { text?: string; response?: { rawResponse?: { body?: string }; body?: string } & Record<string, unknown>; cause?: { message?: string; text?: string } };
      logWarning('Object not generated according to schema, fallback to manual parsing');
      let rawText = err.text;

      // When .text is empty, try alternative sources (AI SDK may not always populate it)
      if (!rawText || typeof rawText !== 'string') {
        if (typeof err.response?.rawResponse?.body === 'string') rawText = err.response.rawResponse.body;
        else if (typeof (err.response as any)?.body === 'string') rawText = (err.response as any).body;
        else if (err.cause && typeof (err.cause as any).text === 'string') rawText = (err.cause as any).text;
      }

      if (!rawText || typeof rawText !== 'string') {
        logWarning('No text in error object, cannot parse manually');
        if (options?.fallbackObject !== undefined) {
          return {
            object: options.fallbackObject,
            usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 } as LanguageModelUsage,
          };
        }
        throw error;
      }

      const usage = (err as any).usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 };
      // 1. First try standard JSON parsing
      try {
        const partialResponse = JSON.parse(rawText);
        logDebug('JSON parse success!');
        return { object: partialResponse as T, usage };
      } catch {
        // 2. Try jsonrepair to fix truncated/malformed JSON
        try {
          const jsonrepair = await getJsonRepair();
          const repairedJson = jsonrepair(rawText);
          const repairedResponse = JSON.parse(repairedJson);
          logDebug('jsonrepair parse success!');
          return { object: repairedResponse as T, usage };
        } catch {
          // 3. Try Hjson for lenient parsing (trailing commas, comments, etc.)
          try {
            const hjsonResponse = Hjson.parse(rawText);
            logDebug('Hjson parse success!');
            return { object: hjsonResponse as T, usage };
          } catch (hjsonError) {
            if (options?.fallbackObject !== undefined) {
              logWarning('JSON parsing failed (model returned non-JSON); using fallback object');
              return {
                object: options.fallbackObject,
                usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 } as LanguageModelUsage,
              };
            }
            logError('All JSON parsing attempts failed (JSON, jsonrepair, Hjson):', { error: hjsonError });
            throw error;
          }
        }
      }
    }
    throw error;
  }
}