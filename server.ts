import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up body parser
  app.use(express.json());

  // Initialize Gemini client on the server side
  // set User-Agent to 'aistudio-build' for telemetry
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route FIRST
  app.post("/api/recipe", async (req, res) => {
    const { dishName } = req.body;
    if (!dishName) {
      return res.status(400).json({ error: "dishName is required" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Generate an authentic, highly detailed Pakistani home recipe for "${dishName}" suitable for a housewife to cook. 
        Include a brief description, ingredients list (with measurements), and step-by-step instructions. 
        At the end, add a section titled "YOUTUBE RECIPE" with a link to YouTube search results for exactly "${dishName}".
        Format the response as clear PLAIN TEXT. 
        - Use ALL CAPS for main section headings (e.g., DESCRIPTION, INGREDIENTS, INSTRUCTIONS, YOUTUBE RECIPE).
        - Use simple dashes (-) for INGREDIENTS.
        - Use numbered lists (1., 2., 3.) for INSTRUCTIONS.
        - Do NOT use any markdown symbols like #, *, or _.`,
      });

      res.json({ text: response.text || "Could not fetch recipe guidelines. Please try again." });
    } catch (error: any) {
      console.error("Error generating recipe on server:", error);
      res.status(500).json({ 
        error: error.message || "Error consulting recipe details. Please try again." 
      });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
