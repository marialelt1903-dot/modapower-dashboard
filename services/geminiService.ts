
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize GoogleGenAI with process.env.API_KEY directly as a named parameter
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTechnicalIssue = async (description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analiza el siguiente reporte de falla técnica en un grupo electrógeno y clasifícalo en uno de estos tipos: MECANICO, ELECTRICO o PANEL. También proporciona una breve recomendación técnica. 
      Descripción: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tipo: { type: Type.STRING, description: "MECANICO, ELECTRICO o PANEL" },
            recomendacion: { type: Type.STRING, description: "Recomendación breve para el técnico" }
          },
          required: ["tipo", "recomendacion"]
        }
      }
    });

    // Access .text property directly from GenerateContentResponse
    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return { tipo: 'MECANICO', recomendacion: 'Revisión manual requerida.' };
  }
};
