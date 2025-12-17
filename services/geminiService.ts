
import { GoogleGenAI, Modality } from "@google/genai";

// Fix: Strictly follow Gemini API guidelines for initialization
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImageWithAI = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getAI();
  const mimeType = base64Image.split(';')[0].split(':')[1];
  const data = base64Image.split(',')[1];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) throw new Error("No image generated");
    
    const part = candidates[0].content.parts.find(p => p.inlineData);
    if (!part || !part.inlineData) throw new Error("No image data in response");

    return `data:image/png;base64,${part.inlineData.data}`;
  } catch (error) {
    console.error("AI Image Edit Error:", error);
    throw error;
  }
};

export const analyzeShapefileMeta = async (fileName: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Proporciona una breve descripción técnica y posibles usos para un archivo shapefile llamado "${fileName}". Limítate a 3 líneas.`,
  });
  // Fix: Ensure .text property is used correctly
  return response.text || "No se pudo obtener análisis.";
};
