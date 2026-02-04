
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestionResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeTextAndSuggestFonts = async (text: string): Promise<AISuggestionResponse> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following text and suggest appropriate font styles and a color scheme: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: { type: Type.STRING, description: 'General emotional sentiment of the text' },
          suggestedColor: { type: Type.STRING, description: 'A hex color code that fits the mood' },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                fontName: { type: Type.STRING },
                category: { type: Type.STRING, description: 'Serif, Sans-Serif, Mono, or Script' },
                reason: { type: Type.STRING, description: 'Why this font fits the text' },
                mood: { type: Type.STRING }
              },
              required: ["fontName", "category", "reason", "mood"]
            }
          }
        },
        required: ["sentiment", "suggestedColor", "suggestions"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}') as AISuggestionResponse;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not analyze text");
  }
};
