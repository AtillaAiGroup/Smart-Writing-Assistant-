import { GoogleGenAI, Type } from "@google/genai";
import { Language, Correction, TextSuggestion } from "../types";

// Initialize AI Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FAST = "gemini-2.5-flash";

/**
 * Checks grammar and spelling for the provided text.
 */
export const checkGrammar = async (text: string, language: Language): Promise<Correction[]> => {
  if (!text.trim()) return [];

  const langName = language === Language.PERSIAN ? "Persian (Farsi)" : "English";
  
  const prompt = `
    Analyze the following ${langName} text for grammar, spelling, and stylistic errors.
    Return a JSON object with a list of corrections. 
    If there are no errors, return an empty list.
    Text: "${text}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            corrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  suggestion: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['grammar', 'spelling', 'style'] }
                },
                required: ['original', 'suggestion', 'explanation', 'type']
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result.corrections || [];
  } catch (error) {
    console.error("Grammar check failed:", error);
    throw new Error("Could not analyze text. Please check your connection.");
  }
};

/**
 * Generates smart completions or next sentences.
 */
export const getSmartSuggestions = async (text: string, language: Language): Promise<TextSuggestion[]> => {
  if (!text.trim()) return [];

  const langName = language === Language.PERSIAN ? "Persian (Farsi)" : "English";

  const prompt = `
    The user is writing in ${langName}. 
    Context: "${text}"
    Suggest 3 different ways to continue this text or complete the current sentence.
    Provide one formal, one casual, and one creative option.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  tone: { type: Type.STRING, enum: ['formal', 'casual', 'creative'] }
                },
                required: ['text', 'tone']
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result.suggestions || [];
  } catch (error) {
    console.error("Suggestion generation failed:", error);
    return [];
  }
};

/**
 * Rewrites the text in a specific tone.
 */
export const rewriteText = async (text: string, language: Language, tone: string): Promise<string> => {
    const langName = language === Language.PERSIAN ? "Persian (Farsi)" : "English";
    const prompt = `Rewrite the following ${langName} text to be more ${tone}. Keep the meaning the same but improve the flow and word choice.\n\nText: "${text}"`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_FAST,
            contents: prompt,
        });
        return response.text?.trim() || text;
    } catch (e) {
        console.error("Rewrite failed", e);
        throw new Error("Could not rewrite text.");
    }
}

/**
 * Summarizes the text.
 */
export const summarizeText = async (text: string, language: Language): Promise<string> => {
    const langName = language === Language.PERSIAN ? "Persian (Farsi)" : "English";
    const prompt = `Provide a concise summary of the following ${langName} text in the same language. Capture the main points.\n\nText: "${text}"`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_FAST,
            contents: prompt,
        });
        return response.text?.trim() || "";
    } catch (e) {
        console.error("Summarization failed", e);
        throw new Error("Could not summarize text.");
    }
}

/**
 * Translates the text.
 */
export const translateText = async (text: string, toLanguage: Language): Promise<string> => {
    const targetLangName = toLanguage === Language.PERSIAN ? "Persian (Farsi)" : "English";
    const prompt = `Translate the following text to ${targetLangName}. Ensure the tone is natural and accurate.\n\nText: "${text}"`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_FAST,
            contents: prompt,
        });
        return response.text?.trim() || "";
    } catch (e) {
        console.error("Translation failed", e);
        throw new Error("Could not translate text.");
    }
}