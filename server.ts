import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Init Gemini SDK
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Helper to run generateContent on AI SDK with model fallback
  async function generateContentWithRetry({ model, contents, config }: { model: string, contents: any, config: any }) {
    // If it's audio (TTS), use the specified TTS model and retry on failure
    const isAudio = config?.responseModalities?.includes('AUDIO') || model === "gemini-3.1-flash-tts-preview";
    
    if (isAudio) {
      // Only gemini-3.1-flash-tts-preview supports the prebuilt voice and AUDIO modality.
      // We retry the same model in case of transient errors, but we don't fall back to non-audio models.
      const maxRetries = 2;
      let lastAudioError;
      
      for (let i = 0; i < maxRetries; i++) {
        try {
          return await ai.models.generateContent({
            model: "gemini-3.1-flash-tts-preview",
            contents: contents,
            config: config
          });
        } catch (error: any) {
          lastAudioError = error;
          if (i < maxRetries - 1) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
      }

      const errorMsg = lastAudioError?.message || String(lastAudioError);
      if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED') || errorMsg.includes('quota') || errorMsg.includes('503')) {
        throw new Error("QUOTA_LIMIT_EXCEEDED");
      }
      throw lastAudioError;
    }

    // Map obsolete or non-existent model names to valid models
    let reqModel = model || "gemini-3.7-flash";
    if (reqModel === "gemini-3.5-flash" || reqModel === "gemini-2.5-flash" || reqModel === "gemini-3.6-flash") {
      reqModel = "gemini-3.7-flash";
    }

    // For text models, try the requested model, and fallback if necessary to other standard options
    const modelsToTry = [reqModel];
    const defaultFallbacks = ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    for (const m of defaultFallbacks) {
      if (!modelsToTry.includes(m)) {
        modelsToTry.push(m);
      }
    }

    let lastError: any = null;
    for (let i = 0; i < modelsToTry.length; i++) {
      const currentModel = modelsToTry[i];
      try {
        console.log(`[API Generate] Attempting with model: ${currentModel} (attempt ${i + 1}/${modelsToTry.length})`);
        const response = await ai.models.generateContent({
          model: currentModel,
          contents: contents,
          config: config
        });
        console.log(`[API Generate] Success with model: ${currentModel}`);
        return response;
      } catch (error: any) {
        lastError = error;
        // console.warn(`[API Generate] Error with model ${currentModel} on attempt ${i + 1}:`, error?.message || "Unknown error");
        
        // Wait 2 seconds before trying next model
        if (i < modelsToTry.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    // If we've exhausted all options, throw a user-friendly error if it's a rate limit
    if (lastError?.message && (lastError.message.includes('429') || lastError.message.includes('503'))) {
      throw new Error("عذراً، يوجد ضغط كبير على السيرفرات حالياً أو تجاوزنا الحد المسموح. يرجى المحاولة بعد قليل.");
    }
    throw lastError;
  }

  // API Route for generateContent
  app.post("/api/generate", async (req, res) => {
    try {
      const { model, contents, config } = req.body;
      const response = await generateContentWithRetry({
        model: model,
        contents: contents,
        config: config
      });
      
      let dataToReturn = response.text;
      
      if (config?.responseModalities?.includes('AUDIO')) {
         const base64Audio = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
         dataToReturn = base64Audio;
      }
      
      res.json({ result: dataToReturn, candidates: response.candidates });
    } catch (error: any) {
      // console.warn("[API Generate API Route Warning]:", error?.message || "Unknown error");
      res.status(500).json({ error: error?.message || String(error) });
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
