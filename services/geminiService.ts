
import { GoogleGenAI, Type } from "@google/genai";
import { RecipeHistory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function fetchRecipeHistory(dish: string): Promise<RecipeHistory> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Examine the deep culinary etymology of the dish "${dish}". Provide its migrations, definitions, and ancestral forms.`,
    config: {
      systemInstruction: `You are a world-class culinary historian and researcher. 
      Analyze the dish as a 'lithological' subject. 
      1. Definition: A brief dictionary-style definition.
      2. Narrative: A concise historical summary of its movement.
      3. Origins: 3-5 key milestones with lat/lng, era, specific location, ancestral name at that stage, and a 'meaning' for that name.
      Use precise geographic coordinates.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dish: { type: Type.STRING },
          definition: { type: Type.STRING },
          narrative: { type: Type.STRING },
          origins: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                era: { type: Type.STRING },
                location: { type: Type.STRING },
                lat: { type: Type.NUMBER },
                lng: { type: Type.NUMBER },
                description: { type: Type.STRING },
                ancestralName: { type: Type.STRING },
                meaning: { type: Type.STRING }
              },
              required: ["era", "location", "lat", "lng", "description"]
            }
          }
        },
        required: ["dish", "definition", "narrative", "origins"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim()) as RecipeHistory;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("SYSTEM_ERROR: LITHOLOGY_RECORDS_NOT_FOUND");
  }
}
