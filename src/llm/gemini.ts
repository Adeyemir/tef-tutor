import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../config.js";
import { RateLimiter } from "../utils/rate-limiter.js";

const genAI = new GoogleGenerativeAI(config.gemini.apiKey);
const rateLimiter = new RateLimiter(config.gemini.maxRPM);

export interface GeminiRequest {
  systemPrompt: string;
  messages: Array<{ role: "user" | "model"; content: string }>;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

export interface GeminiAudioRequest {
  audioBase64: string;
  mimeType: string;
  systemPrompt: string;
  evaluationPrompt: string;
  jsonMode?: boolean;
}

export async function generate(params: GeminiRequest): Promise<string> {
  await rateLimiter.acquire();

  const model = genAI.getGenerativeModel({
    model: config.gemini.model,
    systemInstruction: params.systemPrompt,
    generationConfig: {
      temperature: params.temperature ?? 0.7,
      maxOutputTokens: params.maxTokens ?? 2048,
      responseMimeType: params.jsonMode ? "application/json" : "text/plain",
    },
  });

  const chat = model.startChat({
    history: params.messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
  });

  const lastMessage = params.messages[params.messages.length - 1];
  const result = await chat.sendMessage(lastMessage.content);
  return result.response.text();
}

export async function evaluateAudio(
  params: GeminiAudioRequest
): Promise<string> {
  await rateLimiter.acquire();

  const model = genAI.getGenerativeModel({
    model: config.gemini.model,
    systemInstruction: params.systemPrompt,
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 2048,
      responseMimeType: params.jsonMode ? "application/json" : "text/plain",
    },
  });

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: params.mimeType,
        data: params.audioBase64,
      },
    },
    { text: params.evaluationPrompt },
  ]);

  return result.response.text();
}
