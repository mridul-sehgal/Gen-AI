import OpenAI from "openai";
import { bugSchema } from "./schema.js";
import { ValidationSchema } from "./validationSchema.js";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export const getDefault = (req, res) => {
  res.json({
    message: "GENAI background is runnning",
  });
};

export const aiResponse = async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const response = await client.responses.create({
      model: "openai/gpt-oss-20b",
      instructions:
        "You are a very helpful AI assistant which reads the questions asked by the user and give a very precise and on point answers to them. Also you add a CIAO! after every response you give.",
      input: message,
    });

    res.status(200).json({
      userMessage: message,
      fullResponse: response,
      aiReply: response.output_text,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong while processing your request",
    });
  }
};

export const structuredResponse = async (req, res) => {
  try {
    const message = req.body?.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const response = await client.responses.create({
      model: "openai/gpt-oss-20b",

      input: [
        {
          role: "system",
          content: `You are a software bug analysis assistant.Analyze the user's bug description and generate an appropriate bug report.
                    If the affected module cannot be identified,return "Unknown" as the module.`,
        },
        { role: "user", content: message },
      ],

      text: {
        format: {
          type: "json_schema",
          name: "bug_report",
          strict: true,
          schema: bugSchema,
        },
      },
    });

    const responseData= JSON.parse(response.output_text);
    const validation = ValidationSchema.safeParse(responseData);
    if (!validation.success) {
    throw new Error("Generated bug report failed validation");
  }

    res.status(200).json({
      beforeValidation:response.output_text,
      validationObject:validation,
      aiReply: validation.data,
    });

  } catch (error) {
    console.error("Bug report generation failed:", {
      message: error instanceof Error ? error.message : String(error),
      status: error?.status,
      code: error?.code,
    });
    res.status(500).json({
      error: "Something went wrong while generating the bug report",
    });
  }
};
