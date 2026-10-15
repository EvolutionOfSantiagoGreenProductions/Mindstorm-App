import { runMindStormEnrichment } from "../engine/enrichment";

export const models = {
  chat: 'gemini-3.8-flash',
  enrichment: 'gemini-3.8-flash',
};

export async function enrichPrompt(prompt: string): Promise<string> {
  const result = await runMindStormEnrichment(prompt, 'enrichment');
  return result.enrichedPrompt;
}

export async function generateChatResponse(messages: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<string> {
  try {
    const res = await fetch('/api/gemini/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: models.chat,
        contents: messages,
        systemInstruction: "You are MindStorm Intelligence Engine, an elite AI neural synthesis and prompt enrichment system. You provide expert-level, highly structured, clear, and contextually dense responses with embedded technical precision and actionable knowledge.",
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${res.status}`);
    }

    const data = await res.json();
    if (data.text) {
      return data.text;
    }
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.parts[0]?.text || '';
  } catch {
    const { generateSynthesizedResponse } = await import("./neuralSynthesis");
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.parts[0]?.text || '';
    return generateSynthesizedResponse({ contents: lastUserMsg });
  }
}
