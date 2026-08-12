import { GoogleGenAI } from "@google/genai";
import { runMindStormEnrichment } from "../engine/enrichment";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const models = {
  chat: 'gemini-3-flash-preview',
  enrichment: 'gemini-3-flash-preview',
};

export async function enrichPrompt(prompt: string): Promise<string> {
  const result = await runMindStormEnrichment(prompt, 'enrichment');
  return result.enrichedPrompt;
}

export async function generateChatResponse(messages: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const response = await ai.models.generateContent({
    model: models.chat,
    contents: messages,
    config: {
      systemInstruction: "You are MindStorm Intelligence Engine, an elite AI neural synthesis and prompt enrichment system. You provide expert-level, highly structured, clear, and contextually dense responses with embedded technical precision and actionable knowledge.",
    }
  });

  return response.text;
}

