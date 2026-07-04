import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Helper for lazy Gemini initialization
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genAI;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Smart Next-Word Prediction
  app.post("/api/gemini/predict-next", async (req, res) => {
    try {
      const { currentWords = [], recentCategory = "daily" } = req.body;
      const ai = getGenAI();
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured. Using local defaults.",
          suggestions: [
            { id: "ai-1", title: "please", speechText: "please", emoji: "🙏", category: "social", color: "indigo" },
            { id: "ai-2", title: "thank you", speechText: "thank you", emoji: "💖", category: "social", color: "rose" },
            { id: "ai-3", title: "more", speechText: "more", emoji: "➕", category: "daily", color: "emerald" },
            { id: "ai-4", title: "now", speechText: "now", emoji: "⏰", category: "daily", color: "amber" }
          ]
        });
      }

      const prompt = `You are an AI assistant powered inside an Augmentative and Alternative Communication (AAC) app for non-verbal children and adults.
The user currently has constructed this sentence/phrase so far: "${currentWords.join(" ")}".
The most recent card category used was "${recentCategory}".

Predict 4 highly relevant, helpful, and natural follow-up words or short phrases that make sense to complete or expand their communication.
Make them simple, clear, and universally helpful for daily communication, emotional expression, or activities.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Short display label (1-2 words)" },
                speechText: { type: Type.STRING, description: "Text to be spoken aloud" },
                emoji: { type: Type.STRING, description: "A clear, expressive emoji representing the concept" },
                category: { type: Type.STRING, description: "One of: daily, emotions, activities, food, social, emergency" },
                color: { type: Type.STRING, description: "One of: indigo, emerald, rose, amber, cyan, violet, orange, pink" }
              },
              required: ["title", "speechText", "emoji", "category", "color"]
            }
          }
        }
      });

      const text = response.text || "[]";
      const suggestions = JSON.parse(text);
      res.json({ suggestions: suggestions.map((item: any, idx: number) => ({ ...item, id: `ai-${Date.now()}-${idx}` })) });
    } catch (error: any) {
      console.error("Gemini predict-next error:", error);
      res.status(500).json({ error: error?.message || "Failed to predict next words" });
    }
  });

  // AI Custom Card Generator
  app.post("/api/gemini/generate-card", async (req, res) => {
    try {
      const { prompt: userPrompt } = req.body;
      if (!userPrompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const ai = getGenAI();
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured.",
          card: {
            title: userPrompt.slice(0, 15),
            speechText: userPrompt,
            emoji: "⭐",
            category: "custom",
            color: "indigo"
          }
        });
      }

      const systemPrompt = `You are an expert AAC communication designer. Convert the user's input request into a clean, easy-to-understand Augmentative and Alternative Communication (AAC) picture card.
User Request: "${userPrompt}"

Create a clear card title (max 3 words), natural speech text for text-to-speech, a vibrant emoji icon, a matching category (daily, emotions, activities, food, social, emergency, custom), and an aesthetic Tailwind color accent (indigo, emerald, rose, amber, cyan, violet, orange, pink).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Clean display title (e.g. 'Listen to music')" },
              speechText: { type: Type.STRING, description: "Full spoken phrase (e.g. 'I want to listen to music please')" },
              emoji: { type: Type.STRING, description: "Expressive single emoji (e.g. '🎧')" },
              category: { type: Type.STRING, description: "Category name: daily, emotions, activities, food, social, emergency, or custom" },
              color: { type: Type.STRING, description: "Color theme: indigo, emerald, rose, amber, cyan, violet, orange, or pink" }
            },
            required: ["title", "speechText", "emoji", "category", "color"]
          }
        }
      });

      const text = response.text || "{}";
      const card = JSON.parse(text);
      res.json({ card: { ...card, id: `custom-${Date.now()}`, isCustom: true } });
    } catch (error: any) {
      console.error("Gemini generate-card error:", error);
      res.status(500).json({ error: error?.message || "Failed to generate card" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AAC Communicator Server running on http://localhost:${PORT}`);
  });
}

startServer();
