import { GoogleGenAI, Type } from "@google/genai";
import { ReviewAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeReview(reviewText: string): Promise<ReviewAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analisis ulasan pelanggan berikut dan berikan poin-poin tentang apa yang sudah bagus dan apa yang harus diperbaiki. Berikan respon dalam Bahasa Indonesia.
    
    Ulasan: "${reviewText}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          positives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Daftar hal-hal positif atau apa yang sudah bagus"
          },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Daftar hal-hal yang perlu diperbaiki atau saran perbaikan"
          }
        },
        required: ["positives", "improvements"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      positives: ["Berhasil menganalisis ulasan"],
      improvements: ["Gagal memformat hasil analisis dengan benar"]
    };
  }
}
