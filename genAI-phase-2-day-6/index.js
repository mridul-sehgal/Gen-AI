import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const conversations = new Map();
const PORT = process.env.PORT;

const SYSTEM_INSTRUCTIONS = `
  You are a helpful learning assistant.
  Remember the context of the ongoing conversation.
  Explain technical concepts in beginner-friendly language.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { conversationId, message } = req.body;

    if (!conversationId || !message) {
      return res.status(400).json({
        error: "conversationId and message are required",
      });
    }

    const previousResponseId = conversations.get(conversationId);

    const response = await client.responses.create({
      model: process.env.MODEL,
      instructions: SYSTEM_INSTRUCTIONS,
      input: message,
      //this implementation will work if OpenAI Key is used, currently we are using Groq API and it does'nt support previous_response_id
      ...(previousResponseId && {
        previous_response_id: previousResponseId,
      }),
    });

    conversations.set(conversationId, response.id);
    res.json({
      conversationId,
      message: response.output_text,
    });

  } catch (error) {
    console.error("Chat response generation failed:", {
      message: error instanceof Error ? error.message : String(error),
      status: error?.status,
      code: error?.code,
    });
    res.status(500).json({
      error: "Something went wrong while generating the chat response",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
