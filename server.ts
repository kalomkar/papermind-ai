import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import fileUpload from "express-fileupload";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.use(fileUpload({
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // PDF Extraction Route
  app.post("/api/pdf/extract", async (req, res) => {
    try {
      if (!req.files || !req.files.pdf) {
        return res.status(400).json({ error: "No PDF file uploaded" });
      }

      const pdfFile = req.files.pdf as any;
      const dataBuffer = pdfFile.data;
      
      console.log(`Extracting text from PDF: ${pdfFile.name} (${dataBuffer.length} bytes)`);

      // Robust pdf-parse invocation
      let data: any;
      try {
        // pdf-parse often exports directly or under .default
        const parseFn = typeof pdf === 'function' ? pdf : pdf.default || pdf;
        data = await parseFn(dataBuffer);
      } catch (pdfErr) {
        console.error("Internal pdf-parse error:", pdfErr);
        throw new Error("Failed to parse PDF structure. The file might be corrupted or in an unsupported format.");
      }

      console.log(`Successfully extracted ${data.text?.length || 0} characters from PDF`);

      res.json({
        text: data.text,
        info: data.info,
        metadata: data.metadata,
        numpages: data.numpages
      });
    } catch (error) {
      console.error("Extraction Error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to extract text from PDF" });
    }
  });

  // AI Chat Endpoint (ChatGPT Style)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { prompt, paperContext, history } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Missing prompt" });
      }

      console.log(`[AI Chat] Received prompt: ${prompt.substring(0, 50)}...`);

      const systemInstruction = `You are PaperMind AI, a specialized research assistant. 
      Your goal is to help the user understand the provided research paper.
      Answer questions concisely based on the paper context if possible. 
      If the answer is not in the paper, use your general knowledge but state clearly when you are doing so. 
      Use Markdown for formatting.
      
      Paper Context:
      """
      ${(paperContext || "No text context available.").substring(0, 60000)}
      """`;

      // Filter and format history to ensure alternating user/model roles
      // and valid parts
      const formattedHistory = (history || [])
        .filter((h: any) => h.content && h.content.trim() !== "")
        .map((h: any) => ({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }]
        }));

      // Ensure the history alternates and starts with user if needed, 
      // but generateContent handles arbitrary contents array.
      // However, we append the latest prompt at the end.

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...formattedHistory,
          { role: "user", parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const responseText = response.text || "I'm sorry, I couldn't generate a response for that. The model might have been blocked or the context is too complex.";
      
      console.log(`[AI Chat] Generated response length: ${responseText.length}`);
      res.json({ text: responseText });
    } catch (error) {
      console.error("Chat AI Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      res.status(500).json({ error: "AI Chat failed", details: errorMessage });
    }
  });

  // AI Summarization Endpoint
  app.post("/api/ai/process", async (req, res) => {
    try {
      const { text, type } = req.body;
      if (!text) return res.status(400).json({ error: "No text provided" });

      console.log(`Processing AI request type: ${type}`);

      let prompt = "";
      if (type === "summary") {
        prompt = `Summarize the following research paper text professionally. Include key findings, a beginner-friendly explanation, and a "Too Long; Didn't Read" (TLDR) section. Use Markdown formatting:\n\n${text.substring(0, 30000)}`;
      } else if (type === "keywords") {
        prompt = `Extract major keywords, technologies, and research topics from this text. Return them as a comma-separated list of strings only:\n\n${text.substring(0, 30000)}`;
      } else if (type === "full") {
        prompt = `Analyze this research paper text and provide two things in a structured format:
        1. A professional summary with key findings and a TLDR (Markdown).
        2. A list of 5-10 major keywords.

        Format your response EXACTLY as follows:
        SUMMARY_START
        [Your summary here]
        SUMMARY_END
        KEYWORDS_START
        [Keyword 1, Keyword 2, Keyword 3...]
        KEYWORDS_END

        Text:\n\n${text.substring(0, 40000)}`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          temperature: 0.2, // Lower temperature for more factual summaries
        }
      });

      console.log(`[AI Process] Successfully processed AI ${type}`);
      
      const responseText = response.text || "";

      if (!responseText) {
        throw new Error("AI generated an empty response");
      }

      if (type === "full") {
        let summary = "Summary unavailable.";
        let keywords = "";

        if (responseText.includes("SUMMARY_START")) {
          summary = responseText.split(/SUMMARY_START/i)[1]?.split(/SUMMARY_END/i)[0]?.trim() || summary;
        } else if (responseText.length > 100) {
          // Fallback if AI forgot tags but generated a long response
          summary = responseText.split(/KEYWORDS_START/i)[0]?.trim() || responseText;
        }

        if (responseText.includes("KEYWORDS_START")) {
          keywords = responseText.split(/KEYWORDS_START/i)[1]?.split(/KEYWORDS_END/i)[0]?.trim() || "";
        }

        return res.json({ summary, keywords });
      }

      res.json({ data: responseText });
    } catch (error) {
      console.error("AI processing error:", error);
      res.status(500).json({ error: "Failed to process AI request" });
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
