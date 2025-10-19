import { GoogleGenAI } from "@google/genai";
import { blobToBase64 } from '../utils/fileUtils';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want a more graceful fallback or a configuration page.
  // For this environment, we assume the key is always present.
  console.warn("API_KEY environment variable not set. App may not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const extractPromptFromImage = async (imageFile: File): Promise<string> => {
  const base64Data = await blobToBase64(imageFile);
  const imagePart = {
    inlineData: {
      mimeType: imageFile.type,
      data: base64Data,
    },
  };
  const textPart = {
    text: "Analyze this image and describe it as if you were writing a detailed text prompt for an AI image generator. Focus on the art style, subject matter, composition, colors, lighting, and overall mood. Do not add any conversational fluff, just the prompt.",
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, textPart] },
  });

  return response.text;
};

export const recreateImageWithPrompt = async (
  userImageFile: File,
  prompt: string
): Promise<string> => {
  const base64Data = await blobToBase64(userImageFile);
  
  const userImagePart = {
    inlineData: {
      data: base64Data,
      mimeType: userImageFile.type,
    },
  };

  const textPart = {
    text: `Recreate the person or subject from the provided image using this artistic style and theme: "${prompt}". Focus on applying the style to the person and their immediate surroundings.`,
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [userImagePart, textPart],
    },
    config: {
      responseModalities: ['IMAGE'],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }

  throw new Error("No image was generated.");
};
