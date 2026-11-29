import dotenv from "dotenv";

dotenv.config({ path: "../.env" });
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

if (!apiKey) {
  console.error(" GEMINI_API_KEY is missing from .env");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function testGemini() {
  try {
    console.log("Connecting to Gemini...");
    console.log(`Model: ${model}`);

    const response = await ai.models.generateContent({
      model,
      contents: "Explain JavaScript Promises in exactly two simple sentences.",
    });

    console.log("\n Gemini API is working!");
    console.log("\nGemini Response:\n");
    console.log(response.text);
  } catch (error) {
    console.error("\nGemini API test failed:");
    console.error(error.message);
  }
}

testGemini();
