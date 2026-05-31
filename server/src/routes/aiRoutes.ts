import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const router = express.Router();

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing. Check server/.env");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/summarize", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: `
Summarize this chat in 3 short bullet points:

${messages.map((msg: string) => `- ${msg}`).join("\n")}
      `,
    });

    return res.json({ summary: response.output_text });
  } catch (error) {
    console.error("Summarize error:", error);

    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to summarize chat",
    });
  }
});

router.post("/autocomplete", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: `
Complete this chat message naturally.
Keep it short and friendly.

Message: ${text}
      `,
    });

    return res.json({ suggestion: response.output_text });
  } catch (error) {
    console.error("Autocomplete error:", error);

    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Failed to autocomplete message",
    });
  }
});

router.post("/moderate", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }

    const result = await openai.moderations.create({
      model: "omni-moderation-latest",
      input: text,
    });

    return res.json({
      flagged: result.results[0].flagged,
      categories: result.results[0].categories,
    });
  } catch (error) {
    console.error("Moderation error:", error);

    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to moderate message",
    });
  }
});

export default router;
