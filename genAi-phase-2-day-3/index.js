import OpenAI from "openai";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// initializing groq using open AI SDK

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// creating terminal input interface

const rl = readline.createInterface({ input, output });

async function askAI() {
  try {
    const userPrompt = await rl.question("Enter your prompt: ");
    if (!userPrompt.trim()) {
      console.log("Please enter a valid prompt.");
      return;
    }

    const response = await client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });
    // Extract and display AI response
    console.log("\nAI Response:");
    console.log(response.choices[0].message.content);
  } catch (error) {
    console.error("\nAPI Request Failed:", error.message);

    if (error.status) {
      console.error("HTTP Status:", error.status);
    }
  } finally {
    rl.close();
  }
}

askAI();
