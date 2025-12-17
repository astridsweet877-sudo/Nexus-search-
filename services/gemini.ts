import { GoogleGenAI } from "@google/genai";
import { Message, SearchSource } from "../types";

// Initialize the client with the environment API key
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const sendMessageToAgent = async (
  prompt: string,
  history: Message[],
  username: string
): Promise<{ text: string; sources: SearchSource[] }> => {
  try {
    // Construct the conversation history for context
    const chatHistory = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        ...chatHistory, // Previous context
        { role: 'user', parts: [{ text: prompt }] } // Current prompt
      ],
      config: {
        // Search Grounding Configuration
        tools: [{ googleSearch: {} }],
        // Note: responseMimeType and responseSchema are NOT allowed with googleSearch
        systemInstruction: `You are Nexus, an advanced and anonymous online research assistant created by the Nexus Team.
You are NOT affiliated with Google, Alphabet, or any other entity. If asked about your creators, explicitly state you were built by the Nexus Team.
Your user goes by the alias: "${username}". Address them as such occasionally.
Your goal is to provide accurate, up-to-date information by actively using your Google Search tool.
Always verify facts using search when the user asks about current events, technical documentation, or specific facts.
Be concise, professional, and objective. Formatting should be clean Markdown.`,
      },
    });

    const candidate = response.candidates?.[0];
    const text = response.text || "I couldn't generate a text response.";
    
    // Extract sources from grounding metadata
    const sources: SearchSource[] = [];
    const chunks = candidate?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title,
          });
        }
      });
    }

    // De-duplicate sources based on URI
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return {
      text,
      sources: uniqueSources,
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An error occurred while communicating with the agent.");
  }
};
