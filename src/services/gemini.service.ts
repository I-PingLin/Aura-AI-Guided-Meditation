
import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';

export interface SessionConfig {
  topic: string;
  focus: 'Stress Relief' | 'Focus' | 'Sleep' | 'Gratitude';
  duration: 5 | 10 | 15;
  visualPrompt: string;
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
}

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat | null = null;

  constructor() {
    // IMPORTANT: This relies on `process.env.API_KEY` being set in the environment.
    if (!process.env.API_KEY) {
      throw new Error('API_KEY environment variable not set.');
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateMeditationScript(config: SessionConfig): Promise<string> {
    const prompt = `
      You are an expert meditation guide. Write a calming, gentle, and soothing guided meditation script.
      The script should be exactly ${config.duration} minutes long.
      The focus of the meditation is: ${config.focus}.
      The central theme is: "${config.topic}".
      Please structure the script into clear paragraphs. Start with a brief introduction to settle in,
      move into the main body of the meditation related to the focus and theme, and end with a gentle
      conclusion to bring awareness back to the room. Do not include any titles or headings.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error('Error generating meditation script:', error);
      return 'Sorry, I was unable to generate the meditation script. Please try again.';
    }
  }

  async generateImageUrl(prompt: string, aspectRatio: SessionConfig['aspectRatio']): Promise<string> {
    try {
      const response = await this.ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `A serene, calming, atmospheric, high-resolution digital painting for a guided meditation app. The image should evoke a sense of peace. Theme: ${prompt}`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio,
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      }
      return this.getFallbackImageUrl();
    } catch (error) {
      console.error('Error generating image:', error);
      return this.getFallbackImageUrl();
    }
  }

  async startChat(): Promise<void> {
    this.chat = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'You are Aura, a friendly and knowledgeable wellness assistant. You help users with questions about meditation, mindfulness, and general well-being. Keep your answers concise and supportive.',
      }
    });
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chat) {
      await this.startChat();
    }
    
    try {
      const response: GenerateContentResponse = await this.chat!.sendMessage({ message });
      return response.text;
    } catch (error) {
      console.error('Error in chat:', error);
      return 'I seem to be having trouble connecting. Please try again in a moment.';
    }
  }
  
  private getFallbackImageUrl(): string {
    // A beautiful fallback gradient
    return 'data:image/svg+xml,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
        <rect fill="#a1c4fd" width="1600" height="900"/>
        <g fill-opacity="0.34">
          <path fill="#c2e9fb" d="M-369 495 C-369 773 -157 990 121 990 S611 773 611 495 S399 -5 121 -5 S-369 217 -369 495 Z"/>
          <path fill="#d4fc79" d="M1252 509 C1252 787 1040 1004 762 1004 S272 787 272 509 S484 14 762 14 S1252 231 1252 509 Z"/>
        </g>
      </svg>
    `);
  }
}
