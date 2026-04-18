import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  pros: string[];
  cons: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  comparison: {
    headers: string[];
    rows: {
      feature: string;
      values: string[];
    }[];
  } | null;
  verdict: string;
  summary: string;
}

export async function analyzeDecision(decisionQuery: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `
    You are "The Tiebreaker", an expert decision-making consultant. 
    Analyze the user's decision query deeply. 
    Provide a balanced, objective analysis including Pros/Cons, a SWOT analysis, and a structured comparison if there are multiple options involved.
    If the decision is a binary choice (Should I do X?), compare "Doing X" vs "Not doing X".
    If there are multiple named options, compare them all.
    Finally, give a clear 'Verdict' which is your objective recommendation, and a concise 'Summary'.
    Keep all text professional but scannable.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of pros/advantages" },
      cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of cons/disadvantages" },
      swot: {
        type: Type.OBJECT,
        properties: {
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
          threats: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["strengths", "weaknesses", "opportunities", "threats"],
      },
      comparison: {
        type: Type.OBJECT,
        description: "Side-by-side comparison of options. Return null or empty if not applicable.",
        properties: {
          headers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Column headers (e.g. Option Names)" },
          rows: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                feature: { type: Type.STRING, description: "The aspect being compared (e.g. Cost, Time)" },
                values: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Values for each option corresponding to headers" },
              },
              required: ["feature", "values"],
            },
          },
        },
      },
      verdict: { type: Type.STRING, description: "The final tie-breaking recommendation" },
      summary: { type: Type.STRING, description: "A high-level overview of the trade-offs" },
    },
    required: ["pros", "cons", "swot", "verdict", "summary"],
  };

  const result = await ai.models.generateContent({
    model,
    contents: decisionQuery,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  return JSON.parse(result.text || "{}");
}
