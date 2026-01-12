
import { GoogleGenAI, Type } from "@google/genai";
import { AIAdvice } from "../types";

export const getTemperatureAdvice = async (celsius: number): Promise<AIAdvice | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The temperature is ${celsius}°C (${(celsius * 9/5 + 32).toFixed(1)}°F). Briefly describe the physical sensation of this temperature and provide a one-sentence clothing recommendation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sensation: {
              type: Type.STRING,
              description: "A short descriptive phrase about the temperature feel (e.g., 'Freezing arctic bite')."
            },
            clothing: {
              type: Type.STRING,
              description: "A one-sentence suggestion for what to wear."
            }
          },
          required: ["sensation", "clothing"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim()) as AIAdvice;
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
  }
  return null;
};
