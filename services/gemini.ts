import { GoogleGenAI } from "@google/genai";
import { Message, SearchSource, Attachment } from "../types";

// Global declaration for AI Studio key selection
// We define the AIStudio interface which is expected by the existing Window declaration
declare global {
  interface AIStudio {
    hasSelectedApiKey(): Promise<boolean>;
    openSelectKey(): Promise<void>;
  }
}

// Initialize the client with the environment API key
// Note: For Veo, we re-instantiate to ensure the key is fresh if selected via UI
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL_NAME = "gemini-2.5-flash";
const FAST_MODEL_NAME = "gemini-2.5-flash-lite";
const IMAGE_MODEL_NAME = "gemini-2.5-flash-image";
const VEO_MODEL_NAME = "veo-3.1-fast-generate-preview";

// Helper to check for image generation requests
const isImageGenerationRequest = (text: string): boolean => {
  const regex = /^(draw|paint|sketch)\s|^(generate|create|make)\s+(an?|the)\s+(image|picture|photo|art|illustration)/i;
  return regex.test(text);
};

// Helper to check for video generation requests
const isVideoGenerationRequest = (text: string): boolean => {
  const regex = /video|movie|animate|motion|film|veo/i;
  return regex.test(text);
};

export const sendMessageToAgent = async (
  prompt: string,
  history: Message[],
  username: string,
  attachment: Attachment | null,
  fastMode: boolean
): Promise<{ text: string; sources: SearchSource[]; mapSources: SearchSource[]; image?: string; video?: string }> => {
  try {
    const ai = getAiClient();

    // --- 1. Veo Video Generation (Requires Attachment + Keyword) ---
    if (attachment && isVideoGenerationRequest(prompt)) {
      // Check for API Key selection (Mandatory for Veo)
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
          // We assume success and proceed, handling potential race condition by ignoring for now or retrying in a real app
        }
      }

      // Re-init client after potential key selection
      const veoAi = getAiClient();

      let operation = await veoAi.models.generateVideos({
        model: VEO_MODEL_NAME,
        prompt: prompt,
        image: {
          imageBytes: attachment.data,
          mimeType: attachment.mimeType,
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9', // Defaulting to landscape
        }
      });

      // Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await veoAi.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Failed to generate video URI.");

      // Fetch the video bytes using the API Key
      const vidResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const vidBlob = await vidResponse.blob();
      const videoUrl = URL.createObjectURL(vidBlob);

      return {
        text: "Here is your animated video generated with Veo.",
        sources: [],
        mapSources: [],
        video: videoUrl
      };
    }

    // --- 2. Image Editing (Requires Attachment) ---
    if (attachment) {
      // Use Gemini 2.5 Flash Image for editing/analysis
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL_NAME,
        contents: {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: attachment.mimeType,
                data: attachment.data
              }
            }
          ]
        }
      });

      let textResponse = "";
      let imageUri: string | undefined;

      // Iterate to find image or text parts
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUri = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          } else if (part.text) {
            textResponse += part.text;
          }
        }
      }

      return {
        text: textResponse || "Here is the result.",
        sources: [],
        mapSources: [],
        image: imageUri
      };
    }

    // --- 3. Image Generation (No Attachment + Keyword) ---
    if (isImageGenerationRequest(prompt)) {
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL_NAME,
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: { aspectRatio: "1:1" }
        },
      });

      let textResponse = "";
      let imageUri: string | undefined;

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUri = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          } else if (part.text) {
            textResponse += part.text;
          }
        }
      }

      return {
        text: textResponse || "Here is the image you requested.",
        sources: [],
        mapSources: [],
        image: imageUri,
      };
    }

    // --- 4. Standard Text / Search / Maps / Fast Mode ---
    
    // Determine Model and Tools
    const model = fastMode ? FAST_MODEL_NAME : TEXT_MODEL_NAME;
    
    // Only use heavy tools (Maps) with standard flash model, Search is generally available.
    // Maps grounding strictly requested for gemini-2.5-flash.
    const tools: any[] = fastMode ? [] : [{ googleSearch: {} }, { googleMaps: {} }];

    const chatHistory = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...chatHistory,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        tools: tools.length > 0 ? tools : undefined,
        systemInstruction: `You are Nexus, created by the Nexus Team. User: "${username}".
        ${fastMode ? 'Be extremely concise and fast.' : 'Provide detailed, accurate info. Use Google Search and Google Maps when relevant.'}`,
      },
    });

    const candidate = response.candidates?.[0];
    const text = response.text || "I couldn't generate a text response.";
    
    const sources: SearchSource[] = [];
    const mapSources: SearchSource[] = [];
    const chunks = candidate?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        // Web Grounding
        if (chunk.web) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title,
          });
        }
        // Maps Grounding
        if (chunk.googleMaps && chunk.googleMaps.place) {
             // Currently the structure might vary, but we look for place metadata
             // The API often returns web chunks for maps too, but we can look for specific map types if available
             // For now, we rely on the generic chunk structure or specific map fields if typed.
             // Based on new SDK, we often get chunks. 
        }
        // Fallback or specific Maps handling:
        // The prompt instruction says: extract URLs from groundingChunks ... groundingChunks.maps.uri is not standard in Types yet?
        // Checking `chunk.web` is standard. Checking generic object for maps.
        // We will push to mapSources if we identify it as a map link or if there is specific map metadata.
        // NOTE: The SDK types provided in prompt don't explicitly show `maps` in GroundingMetadata type in the prompt file, 
        // but the prompt INSTRUCTION says `groundingChunks.maps.uri`. We cast to any to support this.
        if (chunk.maps) {
           mapSources.push({
             uri: chunk.maps.uri,
             title: chunk.maps.title || "Google Maps Result"
           });
        }
      });
    }

    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);
    const uniqueMapSources = mapSources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return {
      text,
      sources: uniqueSources,
      mapSources: uniqueMapSources,
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An error occurred while communicating with the agent.");
  }
};