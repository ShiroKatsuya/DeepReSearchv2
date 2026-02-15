import { z } from "zod";
import { ObjectGeneratorSafe } from "../utils/safe-generator";
import { QueryAnalysis, TrackerContext } from "../types";
import { logDebug, logWarning } from "../logging";
import { QUERY_ANALYSIS_MAX_CONCEPTS, QUERY_ANALYSIS_MAX_TOKENS } from "../config";

export const QueryAnalysisSchema = z.object({
    originalQuery: z.string(),
    medicalConcepts: z.array(z.object({
        term: z.string(),
        type: z.string().describe("Type of concept e.g. Condition, Intervention, Outcome, Demographic"),
        meshId: z.string().nullable().describe("MeSH ID if applicable, else null"),
        color: z.string().describe("Hex color code for UI pill")
    })),
    expandedTerms: z.array(z.string()),
    searchStrategy: z.string().describe("Description of the search strategy being used")
});

function buildFallbackQueryAnalysis(query: string): QueryAnalysis {
    return {
        originalQuery: query,
        medicalConcepts: [
            { term: query, type: "Query", meshId: null, color: "#3b82f6" }
        ],
        expandedTerms: [query],
        searchStrategy: "Keyword search across available databases"
    };
}

function isValidQueryAnalysis(obj: unknown): obj is QueryAnalysis {
    if (!obj || typeof obj !== "object") return false;
    const o = obj as Record<string, unknown>;
    if (typeof o.originalQuery !== "string") return false;
    if (!Array.isArray(o.medicalConcepts)) return false;
    if (!Array.isArray(o.expandedTerms)) return false;
    if (typeof o.searchStrategy !== "string") return false;
    for (const c of o.medicalConcepts as Array<unknown>) {
        if (!c || typeof c !== "object") return false;
        const concept = c as Record<string, unknown>;
        if (typeof concept.term !== "string" || typeof concept.type !== "string" || typeof concept.color !== "string") return false;
    }
    return true;
}

export async function generateQueryAnalysis(
    query: string,
    context: TrackerContext
): Promise<QueryAnalysis> {
    const generator = new ObjectGeneratorSafe(context.tokenTracker);
    const fallback = buildFallbackQueryAnalysis(query);

    try {
        const response = await generator.generateObject({
            model: "agent", // Use the main agent model
            maxTokens: QUERY_ANALYSIS_MAX_TOKENS,
            schema: QueryAnalysisSchema,
            system: `You are an expert medical research assistant. Analyze the user's query to extract key medical concepts (max ${QUERY_ANALYSIS_MAX_CONCEPTS}), expand search terms, and define a search strategy.
      
      For colors, use:
      - #ef4444 (Red) for Conditions/Diseases
      - #3b82f6 (Blue) for Interventions/Treatments/Drugs
      - #10b981 (Green) for Outcomes/Mechanisms
      - #f59e0b (Amber) for Demographics/Populations
      - #8b5cf6 (Purple) for Temporal/Study Types
      
      Output strictly in JSON format matching the schema.`,
            messages: [{ role: "user", content: `Analyze this query: "${query}"` }],
            fallbackObject: fallback
        });

        const result = response.object as unknown;
        if (!isValidQueryAnalysis(result)) {
            logWarning("Query analysis result missing required fields (e.g. simulation or malformed response); using fallback", { query });
            return fallback;
        }
        logDebug("Query Analysis generated:", { object: result });
        return result;
    } catch (error) {
        logDebug("Failed to generate query analysis", { error, query });
        return fallback;
    }
}
