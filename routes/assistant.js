
const express = require("express");
const router = express.Router();

let aiClient;

async function getAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing in .env");
  }

  if (!aiClient) {
    const { GoogleGenAI } = await import("@google/genai");

    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
  }

  return aiClient;
}

router.post("/", async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();

    if (!message) {
      return res.status(400).json({
        error: "Please enter a question."
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        error: "Message is too long. Keep it under 2000 characters."
      });
    }

    const ai = await getAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message,
      config: {
        systemInstruction:
          "You are CampusFlow AI Assistant. Help students with campus services, library reservations, canteen information, campus issues, study guidance and general questions. Be friendly, clear and concise. Never claim to have booked a seat, placed an order or submitted an issue. Guide users to the relevant CampusFlow section for those actions."
      }
    });

    res.json({
      reply: response.text || "I could not generate a response. Please try again.",
      mode: "gemini"
    });

  } catch (error) {
    console.error("Gemini API Error:", error.message);

    res.status(500).json({
      error: "AI Assistant is temporarily unavailable. Please try again."
    });
  }
});

module.exports = router;
