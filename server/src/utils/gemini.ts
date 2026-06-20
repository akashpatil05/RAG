import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from server directory explicitly to be safe
dotenv.config({ path: path.join(__dirname, '../../.env') });

const apiKey = process.env.GEMINI_API_KEY;
const isPlaceholderKey = !apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE' || apiKey.trim() === '';

let genAI: GoogleGenerativeAI | null = null;
if (!isPlaceholderKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey!);
    console.log('[Aura Backend] Gemini API client initialized successfully.');
  } catch (err) {
    console.error('[Aura Backend] Failed to initialize Gemini API client:', err);
  }
} else {
  console.warn('[Aura Backend] Gemini API Key is missing or placeholder. Running in Simulator Mode.');
}

/**
 * Calls the Gemini generative model.
 * @param prompt The prompt to send.
 * @param jsonMode If true, requests JSON response format.
 * @param systemInstruction Optional system instruction to guide the model's persona/behavior.
 */
export async function generateGeminiContent(
  prompt: string,
  jsonMode: boolean = false,
  systemInstruction?: string
): Promise<string | null> {
  if (!genAI) {
    return null;
  }

  try {
    const config: any = {
      model: 'gemini-2.5-flash',
    };

    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    if (jsonMode) {
      config.generationConfig = {
        responseMimeType: 'application/json'
      };
    }

    const model = genAI.getGenerativeModel(config);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return text || null;
  } catch (err) {
    console.error('[Aura Backend] Error calling Gemini API:', err);
    return null;
  }
}

export function isGeminiActive(): boolean {
  return genAI !== null;
}

export function cleanAndParseJSON(text: string): any {
  let cleanText = text.trim();
  // Strip opening markdown backticks
  if (cleanText.startsWith('```')) {
    const firstNewline = cleanText.indexOf('\n');
    if (firstNewline !== -1) {
      cleanText = cleanText.substring(firstNewline + 1);
    } else {
      cleanText = cleanText.replace(/^```[a-zA-Z]*/, '');
    }
  }
  // Strip closing markdown backticks
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.substring(0, cleanText.length - 3).trim();
  }
  return JSON.parse(cleanText);
}

